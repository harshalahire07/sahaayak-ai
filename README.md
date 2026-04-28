# Sahaayak AI – Volunteer Coordination Platform

This is a prototype for a hackathon. The app helps NGOs post community needs, use AI to structure and prioritize those needs, and allow volunteers to view and accept tasks.

## Stack

- **Frontend:** React + Vite
- **Styling:** Tailwind CSS
- **Backend:** Firebase
- **Auth:** Firebase Authentication
- **Database:** Firestore
- **Hosting:** Firebase Hosting
- **AI:** Gemini API

## Setup

1. **Clone the repository.**

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up Firebase:**
   - Create a new project on the [Firebase Console](https://console.firebase.google.com/).
   - In your Firebase project, go to **Project settings** > **General** and copy your web app's Firebase configuration.
   - Paste your configuration into `src/firebase/config.js`.
   - Enable Firestore and Firebase Authentication in your Firebase project.

4. **Set up Gemini API:**
   - Get a Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey).
   - Create a `.env.local` file in the root of your project.
   - Add your API key to the `.env.local` file:
     ```
     VITE_GEMINI_API_KEY=YOUR_GEMINI_API_KEY
     ```

5. **Run the development server:**
   ```bash
   npm run dev
   ```

## How to Use

- Sign up as an NGO or a Volunteer.
- NGOs can create new needs and use the "Analyze with AI" feature to automatically structure the need details.
- Volunteers can see a list of open needs and accept tasks.
