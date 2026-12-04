const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const JSZip = require('jszip');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_resumeai_suite';
process.env.GEMINI_API_KEY = 'test_gemini_key_for_mocked_fetch';

const app = require('../server');
const { extractJsonFromText, validateResumeAnalysis } = require('../utils/validateResumeAnalysis');

let mongoServer;
let server;
let baseUrl;

const createMinimalDocxBuffer = async (text) => {
  const zip = new JSZip();
  zip.file(
    '[Content_Types].xml',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'
  );
  zip.file(
    '_rels/.rels',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'
  );
  zip.file(
    'word/document.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>${text}</w:t></w:r></w:p></w:body></w:document>`
  );
  return zip.generateAsync({ type: 'nodebuffer' });
};

const sampleAIResponse = {
  overallScore: 84,
  atsScore: 88,
  sectionScores: {
    summary: 80,
    skills: 90,
    education: 85,
    experience: 82,
    projects: 86,
    certifications: 70,
    formatting: 88,
  },
  detailedAnalysis: {
    professionalSummary: 'Clear concise summary highlighting full-stack experience.',
    technicalSkills: 'Strong React, Node.js, Express, and MongoDB stack listed.',
    softSkills: 'Collaboration and problem solving demonstrated.',
    education: 'B.S. in Computer Science clearly formatted.',
    workExperience: 'Includes concrete engineering responsibilities.',
    internshipExperience: 'No separate internship section listed.',
    projects: 'Projects demonstrate practical MERN stack application.',
    certifications: 'No formal cloud certifications listed.',
    achievements: 'Mentions performance improvement metrics.',
    contactInformation: 'Email and LinkedIn present.',
    grammarAndSpelling: 'No major spelling or grammar errors detected.',
    resumeFormatting: 'Clean single-column structure suitable for ATS.',
  },
  atsDetails: {
    structure: 90,
    headings: 92,
    keywords: 85,
    readability: 89,
    consistency: 88,
    bulletPoints: 84,
    contactInfo: 90,
    tablesAndColumns: 95,
    notes: ['Standard section headings detected.', 'Single-column text extracts cleanly.'],
  },
  strengths: [
    'Strong alignment with MERN stack technologies.',
    'Clean single-column formatting with standard headings.',
  ],
  weaknesses: [
    'Some experience bullets lack quantified impact metrics.',
    'Certifications section is missing.',
  ],
  missingInformation: ['Portfolio or GitHub link is missing.'],
  grammarIssues: ['Minor tense inconsistency in project bullet 2.'],
  recommendations: [
    'Add quantifiable metrics (latency, conversion, or throughput) to work experience.',
    'Include a GitHub profile link in the contact header.',
  ],
};

test.before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
  if (server) await new Promise((resolve) => server.close(resolve));
});

test('Health check responds with ok', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.success, true);
  assert.equal(body.status, 'ok');
});

test('Full Auth flow (register, duplicate check, logout, login, /me, protected guard)', async () => {
  const unauthRes = await fetch(`${baseUrl}/api/auth/me`);
  assert.equal(unauthRes.status, 401);

  const mismatchRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'password123',
      confirmPassword: 'different123',
    }),
  });
  assert.equal(mismatchRes.status, 400);

  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    }),
  });
  assert.equal(regRes.status, 201);
  const regBody = await regRes.json();
  assert.equal(regBody.user.email, 'jane@example.com');
  assert.equal(regBody.user.password, undefined);
  const tokenCookie = regRes.headers.get('set-cookie').split(';')[0];

  const dupRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Jane Two',
      email: 'jane@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    }),
  });
  assert.equal(dupRes.status, 409);

  const meRes = await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: tokenCookie } });
  assert.equal(meRes.status, 200);
  const meBody = await meRes.json();
  assert.equal(meBody.user.name, 'Jane Doe');

  const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
    method: 'POST',
    headers: { Cookie: tokenCookie },
  });
  assert.equal(logoutRes.status, 200);
  assert.ok(logoutRes.headers.get('set-cookie').includes('token=;'));

  const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'jane@example.com', password: 'wrongpassword' }),
  });
  assert.equal(badLogin.status, 401);

  const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'jane@example.com', password: 'password123' }),
  });
  assert.equal(loginRes.status, 200);
});

test('Resume analysis (PDF & DOCX), validation, history, getById, and delete with ownership protection', async () => {
  const user1Reg = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Alice Smith',
      email: 'alice@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    }),
  });
  const user1Cookie = user1Reg.headers.get('set-cookie').split(';')[0];

  const user2Reg = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Bob Jones',
      email: 'bob@example.com',
      password: 'password123',
      confirmPassword: 'password123',
    }),
  });
  const user2Cookie = user2Reg.headers.get('set-cookie').split(';')[0];

  const originalFetch = global.fetch;
  let lastChatPrompt = '';
  global.fetch = async (url, options) => {
    if (String(url).includes('generativelanguage.googleapis.com')) {
      const payload = JSON.parse(options.body);
      const isJsonMode = payload?.generationConfig?.responseMimeType === 'application/json';
      if (!isJsonMode) {
        lastChatPrompt = payload?.contents?.[0]?.parts?.[0]?.text || '';
        return new Response(
          JSON.stringify({
            candidates: [{ content: { parts: [{ text: 'Focus on adding metrics to your experience bullets.' }] } }],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response(
        JSON.stringify({
          candidates: [{ content: { parts: [{ text: JSON.stringify(sampleAIResponse) }] } }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    return originalFetch(url, options);
  };

  try {
    const badForm = new FormData();
    badForm.append('resume', new Blob(['hello world'], { type: 'text/plain' }), 'notes.txt');
    const badFileRes = await fetch(`${baseUrl}/api/resume/analyze`, {
      method: 'POST',
      headers: { Cookie: user1Cookie },
      body: badForm,
    });
    assert.equal(badFileRes.status, 400);

    const pdfBuffer = fs.readFileSync(
      path.join(__dirname, '../node_modules/pdf-parse/test/data/01-valid.pdf')
    );
    const pdfForm = new FormData();
    pdfForm.append('resume', new Blob([pdfBuffer], { type: 'application/pdf' }), 'alice-resume.pdf');

    const pdfAnalyzeRes = await fetch(`${baseUrl}/api/resume/analyze`, {
      method: 'POST',
      headers: { Cookie: user1Cookie },
      body: pdfForm,
    });
    const pdfData = await pdfAnalyzeRes.json();
    assert.equal(pdfAnalyzeRes.status, 201, `Expected 201, got ${pdfAnalyzeRes.status}: ${JSON.stringify(pdfData)}`);
    assert.equal(pdfData.analysis.originalFileName, 'alice-resume.pdf');
    assert.equal(pdfData.analysis.overallScore, 84);
    assert.equal(pdfData.analysis.atsScore, 88);
    const pdfId = pdfData.analysis._id;

    const docxBuffer = await createMinimalDocxBuffer(
      'Alice Smith Full Stack Engineer Experience at Acme Corp built MERN applications with React and MongoDB.'
    );
    const docxForm = new FormData();
    docxForm.append(
      'resume',
      new Blob([docxBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      }),
      'alice-resume.docx'
    );
    const docxAnalyzeRes = await fetch(`${baseUrl}/api/resume/analyze`, {
      method: 'POST',
      headers: { Cookie: user1Cookie },
      body: docxForm,
    });
    assert.equal(docxAnalyzeRes.status, 201);

    const historyRes = await fetch(`${baseUrl}/api/resume/history`, {
      headers: { Cookie: user1Cookie },
    });
    assert.equal(historyRes.status, 200);
    const historyData = await historyRes.json();
    assert.equal(historyData.totalAnalyzed, 2);
    assert.equal(historyData.latestScore, 84);

    const forbiddenGet = await fetch(`${baseUrl}/api/resume/${pdfId}`, {
      headers: { Cookie: user2Cookie },
    });
    assert.equal(forbiddenGet.status, 404);

    const singleRes = await fetch(`${baseUrl}/api/resume/${pdfId}`, {
      headers: { Cookie: user1Cookie },
    });
    assert.equal(singleRes.status, 200);
    const singleData = await singleRes.json();
    assert.equal(singleData.analysis.sectionScores.skills, 90);

    // Chat requires message and passes resume context when owned by user
    const emptyChatRes = await fetch(`${baseUrl}/api/resume/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: user1Cookie },
      body: JSON.stringify({ message: '   ' }),
    });
    assert.equal(emptyChatRes.status, 400);

    const chatRes = await fetch(`${baseUrl}/api/resume/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: user1Cookie },
      body: JSON.stringify({ message: 'How can I improve my score?', resumeId: pdfId }),
    });
    assert.equal(chatRes.status, 200);
    const chatData = await chatRes.json();
    assert.equal(chatData.reply, 'Focus on adding metrics to your experience bullets.');
    assert.ok(lastChatPrompt.includes('alice-resume.pdf'));

    const forbiddenDel = await fetch(`${baseUrl}/api/resume/${pdfId}`, {
      method: 'DELETE',
      headers: { Cookie: user2Cookie },
    });
    assert.equal(forbiddenDel.status, 404);

    const delRes = await fetch(`${baseUrl}/api/resume/${pdfId}`, {
      method: 'DELETE',
      headers: { Cookie: user1Cookie },
    });
    assert.equal(delRes.status, 200);

    const badIdRes = await fetch(`${baseUrl}/api/resume/not-a-valid-id`, {
      headers: { Cookie: user1Cookie },
    });
    assert.equal(badIdRes.status, 400);

    const noFileRes = await fetch(`${baseUrl}/api/resume/analyze`, {
      method: 'POST',
      headers: { Cookie: user1Cookie },
    });
    assert.equal(noFileRes.status, 400);
  } finally {
    global.fetch = originalFetch;
  }
});

test('AI response validator handles fenced JSON and rejects invalid payloads', () => {
  const fenced = '```json\n' + JSON.stringify(sampleAIResponse) + '\n```';
  const validated = validateResumeAnalysis(extractJsonFromText(fenced));
  assert.equal(validated.overallScore, 84);
  assert.equal(validated.atsScore, 88);

  assert.throws(() => extractJsonFromText('not json at all'), /malformed JSON/i);
  assert.throws(
    () => validateResumeAnalysis({ overallScore: 'bad', atsScore: 80, sectionScores: {} }),
    /valid number/i
  );
});
