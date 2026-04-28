const functions = require("firebase-functions");
const admin = require("firebase-admin");
const { GoogleGenerativeAI } = require("@google/generative-ai");

admin.initializeApp();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

exports.analyzeNeed = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "The function must be called while authenticated."
    );
  }

  const { description } = data;
  if (!description) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      'The function must be called with a "description" argument.'
    );
  }

  try {
    const prompt = `Analyze the following need description and return a JSON object with the following structure: {"title": "...", "urgency": "low | medium | high", "required_skills": ["..."], "required_volunteers": number, "priority_score": number (0-100), "impact_estimate": "...", "reasoning": ["..."]}. Description: ${description}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = await response.text();
    const json = JSON.parse(text.replace(/```json/g, '').replace(/```/g, ''));
    return json;
  } catch (error) {
    console.error("Error analyzing with AI:", error);
    throw new functions.https.HttpsError("internal", "Failed to analyze with AI.");
  }
});

exports.generateVolunteerExplanation = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "The function must be called while authenticated."
    );
  }

  const { need, volunteer } = data;
  if (!need || !volunteer) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      'The function must be called with "need" and "volunteer" arguments.'
    );
  }

  const volunteerSkills = volunteer.skills;
  const requiredSkills = need.required_skills;

  if (!Array.isArray(volunteerSkills) || !Array.isArray(requiredSkills)) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "Volunteer and need objects must have 'skills' and 'required_skills' arrays."
    );
  }

  const volunteerSkillsText = volunteerSkills.length > 0 ? volunteerSkills.join(', ') : 'no specific skills listed';
  const requiredSkillsText = requiredSkills.length > 0 ? requiredSkills.join(', ') : 'no specific skills required';

  try {
    const prompt = `A volunteer with skills [${volunteerSkillsText}] is considering a need that requires [${requiredSkillsText}]. Explain in a short, encouraging sentence why they are a strong fit for this need.`;
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = await response.text();
    return { explanation: text };
  } catch (error) {
    console.error("Error generating volunteer explanation with AI:", error);
    throw new functions.https.HttpsError(
      "internal",
      "Failed to generate volunteer explanation with AI."
    );
  }
});

exports.recommendNeeds = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "The function must be called while authenticated."
    );
  }

  const { volunteerProfile, needs } = data;
  if (!volunteerProfile || !needs || !Array.isArray(needs)) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "The function must be called with a 'volunteerProfile' and a list of 'needs'."
    );
  }

  try {
    const prompt = `
      Based on the volunteer profile and the list of needs, return a JSON array of recommendations.
      
      Volunteer Profile:
      - Skills: ${volunteerProfile.skills.join(', ') || 'None'}
      - Location: ${volunteerProfile.location || 'Not specified'}

      Needs List:
      ${needs.map(n => `- ID: ${n.id}, Title: "${n.title}", Required Skills: [${n.required_skills?.join(', ')}], Location: ${n.location}`).join('\n')}

      Return a JSON array, ranking the most suitable needs for the volunteer.
      Each object in the array should have:
      1. "needId": The ID of the need.
      2. "fitScore": A number from 0 to 100 indicating how good the fit is.
      3. "explanation": A short, encouraging sentence explaining why it's a strong fit (e.g., "Your skills in X and Y make you a perfect match for this project.").

      Example response:
      [
          { "needId": "need-123", "fitScore": 95, "explanation": "Your web development skills are exactly what's needed for this project." },
          { "needId": "need-456", "fitScore": 80, "explanation": "This project is in your local area and could use your marketing expertise." }
      ]
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = await response.text();
    const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    const recommendations = JSON.parse(cleanedText);
    return recommendations;

  } catch (error) {
    console.error("Error recommending needs with AI:", error);
    throw new functions.https.HttpsError("internal", "Failed to get AI recommendations.");
  }
});
