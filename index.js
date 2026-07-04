require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Job 1: Deep Resume Analytics
app.post('/api/score', async (req, res) => {
    try {
        const { resume, jobDescription } = req.body;
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        
        const prompt = `
            You are an expert technical recruiter. Analyze this resume against the job description.
            Return EXACTLY a JSON object. No markdown. No text outside the JSON.
            Keys required:
            'score': number out of 100.
            'skillGaps': array of 3 missing skills.
            'keywordsToAdd': array of 3 exact ATS keywords missing.
            'suggestions': array of 2 actionable improvements.
            
            Resume: ${resume}
            Job Description: ${jobDescription}
        `;

        const result = await model.generateContent(prompt);
        let responseText = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
        res.json(JSON.parse(responseText));
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to analyze resume." });
    }
});

// Job 2: Referral Message Generation
app.post('/api/referral', async (req, res) => {
    try {
        const { targetCompany, targetRole, myBackground } = req.body;
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        
        const prompt = `
            Write a concise, professional LinkedIn/Email message (under 120 words) for a student asking a college alumni for a referral.
            Alumni works at: ${targetCompany} as a ${targetRole}.
            Student background: ${myBackground}.
            Keep it highly professional, respectful of their time, and direct. Do not include subject lines.
        `;

        const result = await model.generateContent(prompt);
        res.json({ message: result.response.text().trim() });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to generate message." });
    }
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Backend server is running on http://localhost:${PORT}`);
});