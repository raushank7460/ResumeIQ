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
const callGemini = async (prompt, apiKey, jsonMode = true) => {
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
        temperature: jsonMode ? 0.2 : 0.5,
        ...(jsonMode ? { responseMimeType: "application/json" } : {}),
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
const callOpenAI = async (prompt, apiKey, jsonMode = true) => {
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: jsonMode ? 0.2 : 0.5,
      ...(jsonMode ? { response_format: { type: "json_object" } } : {}),
      messages: [
        {
          role: "system",
          content: jsonMode
            ? "You are a precise resume analyzer. Return valid JSON only."
            : "You are ResumeAI Assistant, a concise and helpful resume analysis chatbot.",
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

const runAI = async (prompt, jsonMode = true) => {
  const provider = (process.env.AI_PROVIDER || "gemini").toLowerCase();
  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  if (provider === "openai") {
    if (!isConfiguredKey(openaiKey)) {
      throw createError("OpenAI API key is missing.", 503);
    }
    return callOpenAI(prompt, openaiKey, jsonMode);
  }

  if (provider === "gemini") {
    if (isConfiguredKey(geminiKey)) {
      return callGemini(prompt, geminiKey, jsonMode);
    }
    if (isConfiguredKey(openaiKey)) {
      return callOpenAI(prompt, openaiKey, jsonMode);
    }
    throw createError("AI API key is missing. Check backend/.env.", 503);
  }

  throw createError(`Unsupported AI provider: ${provider}`, 400);
};

// Main resume analysis function
const analyzeResumeWithAI = async ({ resumeText, fileName }) => {
  if (!resumeText?.trim()) {
    throw createError("Resume text is empty.", 400);
  }

  const prompt = buildAnalysisPrompt(resumeText, fileName);
  const rawText = await runAI(prompt, true);
  const result = extractJsonFromText(rawText);

  return validateResumeAnalysis(result);
};

// Chatbot assistant function
const chatWithAI = async ({ message, resumeContext, history = [] }) => {
  const recentHistory = Array.isArray(history)
    ? history
        .slice(-6)
        .filter((m) => m && typeof m.text === "string" && m.text.trim())
        .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.text.trim()}`)
        .join("\n")
    : "";

  const contextBlock = resumeContext
    ? `Active Resume Analysis (${resumeContext.originalFileName}):
Overall Score: ${resumeContext.overallScore}/100 | ATS Score: ${resumeContext.atsScore}/100
Section Scores: ${JSON.stringify(resumeContext.sectionScores)}
Strengths: ${(resumeContext.strengths || []).join("; ")}
Weaknesses: ${(resumeContext.weaknesses || []).join("; ")}
Missing Information: ${(resumeContext.missingInformation || []).join("; ")}
Grammar Issues: ${(resumeContext.grammarIssues || []).join("; ")}
Recommendations: ${(resumeContext.recommendations || []).join("; ")}`
    : "No specific resume report is currently open.";

  const prompt = `You are ResumeAI Assistant, a concise and practical helper for resume improvement and ATS readiness.
Never invent fake experience, skills, or credentials. Keep answers clear, brief, and directly helpful.

${contextBlock}

${recentHistory ? `Recent conversation:\n${recentHistory}\n` : ""}User: ${message.trim()}
Assistant:`;

  const reply = await runAI(prompt, false);
  return reply.trim();
};

module.exports = { analyzeResumeWithAI, chatWithAI };
