import { GoogleGenerativeAI } from "@google/generative-ai";
import Resume from "../models/Resume.js";
import Analysis from "../models/Analysis.js";


export const analyzeResume = async (req, res) => {
  try {
    
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const { resumeId, jobDescription } = req.body;

    if (!resumeId || !jobDescription) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const resume = await Resume.findById(resumeId);
    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }

    const resumeText = resume.extractedText;
    const prompt = `
      You are an expert ATS (Applicant Tracking System). Analyze the following resume text against the provided job description.
      You must extract actual professional skills (both technical and soft skills). Ignore common filler words (like "great", "team", "daily", "developer").

      Job Description:
      ${jobDescription}

      Resume Text:
      ${resumeText}

      Respond STRICTLY with a JSON object in the exact format below. Do not include markdown formatting or the word \`json\`.
      {
        "matchedSkills": ["array of actual skills found in both"],
        "missingSkills": ["array of actual skills in JD but missing in resume"],
        "keywordScore": <number 0-100 based on skills match>,
        "experienceScore": <number 0-100 based on years of experience required vs found>,
        "structureScore": <number 0-100 based on presence of standard resume sections>,
        "quantificationScore": <number 0-100 based on use of numbers/metrics in resume>,
        "formattingScore": <number 0-100 based on length and readability>,
        "suggestions": ["3 to 4 specific, actionable suggestions to improve the resume for this exact job"]
      }
    `;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(prompt);
    let aiResponse = result.response.text();

    aiResponse = aiResponse.replace(/```json/g, '').replace(/```/g, '').trim();
    const aiData = JSON.parse(aiResponse);

    const finalScore =
      (aiData.keywordScore * 0.4) +
      (aiData.experienceScore * 0.2) +
      (aiData.structureScore * 0.15) +
      (aiData.quantificationScore * 0.15) +
      (aiData.formattingScore * 0.1);

    const analysis = await Analysis.create({
      user: req.user._id,
      resume: resume._id,
      jobDescription,
      atsScore: Math.round(finalScore),
      breakdown: {
        keywordScore: Math.round(aiData.keywordScore),
        experienceScore: Math.round(aiData.experienceScore),
        structureScore: Math.round(aiData.structureScore),
        quantificationScore: Math.round(aiData.quantificationScore),
        formattingScore: Math.round(aiData.formattingScore)
      },
      matchedSkills: aiData.matchedSkills,
      missingSkills: aiData.missingSkills,
      suggestions: aiData.suggestions
    });

    res.json({
      atsScore: analysis.atsScore,
      suggestions: analysis.suggestions.map((s, i) => ({
        id: i + 1,
        type: "improvement",
        title: "Resume Improvement",
        description: s
      })),
      skills: [
        ...analysis.matchedSkills.map(skill => ({ name: skill, status: "matched" })),
        ...analysis.missingSkills.slice(0, 6).map(skill => ({ name: skill, status: "missing" }))
      ],
      skillsMatchPercentage: Math.round(aiData.keywordScore),
      detailedMetrics: {
        keywordDensity: Math.round(aiData.keywordScore),
        readabilityScore: Math.round(aiData.formattingScore),
        sectionCompleteness: Math.round(aiData.structureScore),
        experienceRelevance: Math.round(aiData.experienceScore)
      }
    });

  } catch (error) {
    console.error("AI Analysis Error:", error);
    res.status(500).json({ message: "Failed to analyze resume", error: error.message });
  }
};