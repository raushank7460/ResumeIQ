// const createError = require('./createError');
// const { extractJsonFromText, validateResumeAnalysis } = require('./validateResumeAnalysis');

// const buildAnalysisPrompt = (resumeText, fileName) => `You are an expert resume reviewer and ATS specialist.
// Analyze the following resume and return ONLY a valid JSON object matching the exact schema below.

// STRICT RULES:
// 1. Base every score and feedback item STRICTLY on the provided resume text.
// 2. NEVER invent fake work experience, skills, degrees, certifications, projects, or metrics.
// 3. If a section is missing or weak, score it accurately (0-30 if missing) and note what is missing.
// 4. Evaluate all 12 areas (summary, technical skills, soft skills, education, work experience, internship experience, projects, certifications, achievements, contact info, grammar/spelling, formatting) and all 8 ATS factors.

// JSON schema (all numeric scores must be integers 0-100):
// {
//   "overallScore": 0,
//   "atsScore": 0,
//   "sectionScores": {
//     "summary": 0, "skills": 0, "education": 0, "experience": 0,
//     "projects": 0, "certifications": 0, "formatting": 0
//   },
//   "detailedAnalysis": {
//     "professionalSummary": "", "technicalSkills": "", "softSkills": "", "education": "",
//     "workExperience": "", "internshipExperience": "", "projects": "", "certifications": "",
//     "achievements": "", "contactInformation": "", "grammarAndSpelling": "", "resumeFormatting": ""
//   },
//   "atsDetails": {
//     "structure": 0, "headings": 0, "keywords": 0, "readability": 0,
//     "consistency": 0, "bulletPoints": 0, "contactInfo": 0, "tablesAndColumns": 0,
//     "notes": [""]
//   },
//   "strengths": [""],
//   "weaknesses": [""],
//   "missingInformation": [""],
//   "grammarIssues": [""],
//   "recommendations": [""]
// }

// Filename: ${fileName}
// Resume text:
// """
// ${resumeText}
// """`;

// const isConfiguredKey = (key) => Boolean(key && key.trim() && !key.trim().startsWith('your_'));

// const callGemini = async (prompt, apiKey) => {
//   const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
//   const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
//     model
//   )}:generateContent?key=${encodeURIComponent(apiKey)}`;

//   const res = await fetch(url, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({
//       contents: [{ role: 'user', parts: [{ text: prompt }] }],
//       generationConfig: { temperature: 0.2, responseMimeType: 'application/json' },
//     }),
//   });

//   if (!res.ok) {
//     throw createError(`Gemini AI request failed (${res.status}). Check your API key and quota.`, 502);
//   }

//   const data = await res.json();
//   return data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
// };

// const callOpenAI = async (prompt, apiKey) => {
//   const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
//   const res = await fetch('https://api.openai.com/v1/chat/completions', {
//     method: 'POST',
//     headers: {
//       'Content-Type': 'application/json',
//       Authorization: `Bearer ${apiKey}`,
//     },
//     body: JSON.stringify({
//       model,
//       temperature: 0.2,
//       response_format: { type: 'json_object' },
//       messages: [
//         { role: 'system', content: 'You are a precise resume analyzer that outputs valid JSON only.' },
//         { role: 'user', content: prompt },
//       ],
//     }),
//   });

//   if (!res.ok) {
//     throw createError(`OpenAI request failed (${res.status}). Check your API key and quota.`, 502);
//   }

//   const data = await res.json();
//   return data?.choices?.[0]?.message?.content || '';
// };

// const analyzeResumeWithAI = async ({ resumeText, fileName }) => {
//   const prompt = buildAnalysisPrompt(resumeText, fileName);
//   const provider = (process.env.AI_PROVIDER || 'gemini').toLowerCase();
//   const geminiKey = process.env.GEMINI_API_KEY;
//   const openaiKey = process.env.OPENAI_API_KEY;

//   let rawText;
//   if (provider === 'openai' && isConfiguredKey(openaiKey)) {
//     rawText = await callOpenAI(prompt, openaiKey);
//   } else if (isConfiguredKey(geminiKey)) {
//     rawText = await callGemini(prompt, geminiKey);
//   } else if (isConfiguredKey(openaiKey)) {
//     rawText = await callOpenAI(prompt, openaiKey);
//   } else {
//     throw createError('AI service is not configured. Set GEMINI_API_KEY or OPENAI_API_KEY in backend/.env.', 503);
//   }

//   return validateResumeAnalysis(extractJsonFromText(rawText));
// };

// module.exports = { analyzeResumeWithAI };


const createError = require("./createError");
const {
  extractJsonFromText,
  validateResumeAnalysis,
} = require("./validateResumeAnalysis");

// Build AI analysis prompt
const buildAnalysisPrompt = (resumeText, fileName) => `
You are an expert resume reviewer and ATS specialist.

Analyze the resume and return ONLY a valid JSON object.

STRICT RULES:
1. Base all scores and feedback strictly on resume text.
2. Never invent experience, skills, degrees, certifications or achievements.
3. If information is missing, give an accurate low score.
4. Evaluate all 12 areas and 8 ATS factors.
5. All numeric scores must be integers between 0 and 100.
6. Return valid JSON only. No markdown or extra text.

JSON SCHEMA:
{
  "overallScore": 0,
  "atsScore": 0,
  "sectionScores": {
    "summary": 0,
    "skills": 0,
    "education": 0,
    "experience": 0,
    "projects": 0,
    "certifications": 0,
    "formatting": 0
  },
  "detailedAnalysis": {
    "professionalSummary": "",
    "technicalSkills": "",
    "softSkills": "",
    "education": "",
    "workExperience": "",
    "internshipExperience": "",
    "projects": "",
    "certifications": "",
    "achievements": "",
    "contactInformation": "",
    "grammarAndSpelling": "",
    "resumeFormatting": ""
  },
  "atsDetails": {
    "structure": 0,
    "headings": 0,
    "keywords": 0,
    "readability": 0,
    "consistency": 0,
    "bulletPoints": 0,
    "contactInfo": 0,
    "tablesAndColumns": 0,
    "notes": [""]
  },
  "strengths": [""],
  "weaknesses": [""],
  "missingInformation": [""],
  "grammarIssues": [""],
  "recommendations": [""]
}

Filename: ${fileName}

Resume text:
"""
${resumeText}
"""
`;

// Check API key
const isConfiguredKey = (key) =>
  Boolean(key && key.trim() && !key.trim().startsWith("your_"));

// Gemini API
const callGemini = async (prompt, apiKey) => {
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: "application/json",
      },
    }),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    console.error("Gemini API Error:", {
      status: res.status,
      message: data?.error?.message,
      model,
    });

    throw createError(
      `Gemini API failed (${res.status}): ${data?.error?.message || "Unknown error"}`,
      502
    );
  }

  const text = data?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || "")
    .join("");

  if (!text) {
    console.error("Gemini returned no text:", {
      model,
      finishReason: data?.candidates?.[0]?.finishReason,
      promptFeedback: data?.promptFeedback,
    });

    throw createError("Gemini returned an empty response.", 502);
  }

  return text;
};

// OpenAI API fallback
const callOpenAI = async (prompt, apiKey) => {
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: "You are a precise resume analyzer. Return valid JSON only.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    }),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    console.error("OpenAI API Error:", {
      status: res.status,
      message: data?.error?.message,
      model,
    });

    throw createError(
      `OpenAI API failed (${res.status}): ${data?.error?.message || "Unknown error"}`,
      502
    );
  }

  const text = data?.choices?.[0]?.message?.content;

  if (!text) {
    throw createError("OpenAI returned an empty response.", 502);
  }

  return text;
};

// Main resume analysis function
const analyzeResumeWithAI = async ({ resumeText, fileName }) => {
  if (!resumeText?.trim()) {
    throw createError("Resume text is empty.", 400);
  }

  const prompt = buildAnalysisPrompt(resumeText, fileName);
  const provider = (process.env.AI_PROVIDER || "gemini").toLowerCase();

  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  let rawText;

  if (provider === "openai") {
    if (!isConfiguredKey(openaiKey)) {
      throw createError("OpenAI API key is missing.", 503);
    }

    rawText = await callOpenAI(prompt, openaiKey);
  } else if (provider === "gemini") {
    if (isConfiguredKey(geminiKey)) {
      rawText = await callGemini(prompt, geminiKey);
    } else if (isConfiguredKey(openaiKey)) {
      rawText = await callOpenAI(prompt, openaiKey);
    } else {
      throw createError("AI API key is missing. Check backend/.env.", 503);
    }
  } else {
    throw createError(`Unsupported AI provider: ${provider}`, 400);
  }

  const result = extractJsonFromText(rawText);

  return validateResumeAnalysis(result);
};

module.exports = { analyzeResumeWithAI };
