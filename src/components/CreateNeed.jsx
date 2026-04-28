import { useState } from 'react';
import { auth, db } from '../firebase/config';
import { collection, addDoc } from 'firebase/firestore';
import { analyzeNeedWithAI } from '../utils/gemini';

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
  const user = auth.currentUser;

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    const result = await analyzeNeedWithAI(description);
    setIsAnalyzing(false);
    if (result && !result.error) {
      setTitle(result.title || title);
      setUrgency(result.urgency || urgency);
      setRequiredSkills(result.requiredSkills || requiredSkills);
      setRequiredVolunteers(result.requiredVolunteers || requiredVolunteers);
      setPriorityScore(result.priority_score || priorityScore);
      setImpactEstimate(result.impact_estimate || impactEstimate);
      setReasoning(result.reasoning || reasoning);
    }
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
          requiredSkills,
          requiredVolunteers,
          priorityScore,
          impactEstimate,
          reasoning,
          status: 'open',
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
            <textarea
              className="w-full px-3 py-2 border rounded-lg"
              rows="4"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            ></textarea>
          </div>
          <div className="mb-4">
            <button
              type="button"
              onClick={handleAnalyze}
              className="w-full bg-purple-500 text-white py-2 rounded-lg hover:bg-purple-600 disabled:bg-purple-300"
              disabled={isAnalyzing}
            >
              {isAnalyzing ? 'Analyzing...' : 'Analyze with AI'}
            </button>
          </div>
          <div className="mb-4">
            <label className="block text-gray-700">Title</label>
            <input
              type="text"
              className="w-full px-3 py-2 border rounded-lg"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700">Location</label>
            <input
              type="text"
              className="w-full px-3 py-2 border rounded-lg"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700">Urgency</label>
            <select
              className="w-full px-3 py-2 border rounded-lg"
              value={urgency}
              onChange={(e) => setUrgency(e.target.value)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className="mb-4">
            <label className="block text-gray-700">Required Skills (comma-separated)</label>
            <input
              type="text"
              className="w-full px-3 py-2 border rounded-lg"
              value={requiredSkills.join(', ')}
              onChange={(e) => setRequiredSkills(e.target.value.split(', ').map(skill => skill.trim()))}
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700">Required Volunteers</label>
            <input
              type="number"
              className="w-full px-3 py-2 border rounded-lg"
              value={requiredVolunteers}
              onChange={(e) => setRequiredVolunteers(parseInt(e.target.value, 10))}
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="mr-4 bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600"
            >
              Create Need
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateNeed;
