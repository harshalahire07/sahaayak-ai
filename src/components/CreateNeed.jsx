import { useState } from 'react';
import { auth, db, functions } from '../firebase/config';
import { collection, addDoc } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';

const CreateNeed = ({ onClose }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [urgency, setUrgency] = useState('low');
  const [requiredSkills, setRequiredSkills] = useState([]);
  const [requiredVolunteers, setRequiredVolunteers] = useState(1);
  const [priorityScore, setPriorityScore] = useState(0);
  const [impactEstimate, setImpactEstimate] = useState(0);
  const [reasoning, setReasoning] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalyzed, setAiAnalyzed] = useState(false);
  const user = auth.currentUser;

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    const analyzeNeed = httpsCallable(functions, 'analyzeNeed');
    try {
      const result = await analyzeNeed({ description });
      const data = result.data;
      setTitle(data.title || title);
      setUrgency(data.urgency || urgency);
      setRequiredSkills(data.required_skills || requiredSkills);
      setRequiredVolunteers(data.required_volunteers || requiredVolunteers);
      setPriorityScore(data.priority_score || priorityScore);
      setImpactEstimate(data.impact_estimate || impactEstimate);
      setReasoning(data.reasoning || reasoning);
      setAiAnalyzed(true);
    } catch (error) {
      console.error("Error analyzing with AI:", error);
    }
    setIsAnalyzing(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (user) {
      try {
        await addDoc(collection(db, 'needs'), {
          title,
          description,
          location,
          urgency,
          required_skills: requiredSkills,
          required_volunteers: requiredVolunteers,
          priority_score: priorityScore,
          impact_estimate: impactEstimate,
          reasoning,
          status: 'open',
          assignedVolunteers: [],
          createdBy: user.uid,
          createdAt: new Date(),
        });
        onClose();
      } catch (error) {
        console.error("Error creating need:", error);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-lg">
        <h2 className="text-2xl font-bold mb-6">Create a New Need</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700">Description</label>
            <textarea className="w-full px-3 py-2 border rounded-lg" rows="4" value={description} onChange={(e) => setDescription(e.target.value)}></textarea>
          </div>
          <div className="mb-4">
            <button type="button" onClick={handleAnalyze} className="w-full bg-purple-500 text-white py-2 rounded-lg hover:bg-purple-600 disabled:bg-purple-300" disabled={isAnalyzing || !description}>
              {isAnalyzing ? 'Analyzing...' : 'Analyze with Gemini AI'}
            </button>
          </div>

          {aiAnalyzed && (
            <div className="p-4 mb-4 bg-purple-50 border border-purple-200 rounded-lg">
              <h3 className="text-lg font-bold mb-2 flex items-center">AI Insights <span className="ml-2 px-2 py-0.5 text-xs font-semibold bg-purple-200 text-purple-800 rounded-full">Powered by Google Gemini</span></h3>
              <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center">
                      <div className="text-4xl font-bold text-purple-600">{priorityScore}</div>
                      <div className="text-sm text-gray-600">Priority Score</div>
                  </div>
                  <div className="text-center">
                      <div className="text-4xl font-bold text-purple-600">{impactEstimate}</div>
                      <div className="text-sm text-gray-600">Impact Estimate</div>
                  </div>
              </div>
              <div>
                  <h4 className="font-bold">Reasoning:</h4>
                  <ul className="list-disc list-inside text-sm text-gray-700">
                      {reasoning.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
              </div>
            </div>
          )}

          <div className="mb-4">
            <label className="block text-gray-700 flex items-center">Title {aiAnalyzed && <span className="ml-2 text-xs font-semibold bg-green-200 text-green-800 px-2 py-0.5 rounded-full">AI-suggested</span>}</label>
            <input type="text" className="w-full px-3 py-2 border rounded-lg" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700">Location</label>
            <input type="text" className="w-full px-3 py-2 border rounded-lg" value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 flex items-center">Urgency {aiAnalyzed && <span className="ml-2 text-xs font-semibold bg-green-200 text-green-800 px-2 py-0.5 rounded-full">AI-suggested</span>}</label>
            <select className="w-full px-3 py-2 border rounded-lg" value={urgency} onChange={(e) => setUrgency(e.target.value)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 flex items-center">Required Skills (comma-separated) {aiAnalyzed && <span className="ml-2 text-xs font-semibold bg-green-200 text-green-800 px-2 py-0.5 rounded-full">AI-suggested</span>}</label>
            <input type="text" className="w-full px-3 py-2 border rounded-lg" value={requiredSkills.join(', ')} onChange={(e) => setRequiredSkills(e.target.value.split(', ').map(skill => skill.trim()))} />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 flex items-center">Required Volunteers {aiAnalyzed && <span className="ml-2 text-xs font-semibold bg-green-200 text-green-800 px-2 py-0.5 rounded-full">AI-suggested</span>}</label>
            <input type="number" className="w-full px-3 py-2 border rounded-lg" value={requiredVolunteers} onChange={(e) => setRequiredVolunteers(parseInt(e.target.value, 10))} />
          </div>
          <div className="flex justify-end">
            <button type="button" onClick={onClose} className="mr-4 bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600">Cancel</button>
            <button type="submit" className="bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600">Create Need</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateNeed;
