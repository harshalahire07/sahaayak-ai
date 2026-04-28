import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase/config';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import CreateNeed from '../components/CreateNeed';

const NgoDashboard = () => {
  const [needs, setNeeds] = useState([]);
  const [showCreateNeed, setShowCreateNeed] = useState(false);
  const user = auth.currentUser;
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      const q = query(collection(db, 'needs'), where('createdBy', '==', user.uid));
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const needsData = [];
        querySnapshot.forEach((doc) => {
          needsData.push({ ...doc.data(), id: doc.id });
        });
        setNeeds(needsData);
      });
      return () => unsubscribe();
    } else {
      navigate('/login');
    }
  }, [user, navigate]);

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'high':
        return 'bg-red-500';
      case 'medium':
        return 'bg-yellow-500';
      case 'low':
      default:
        return 'bg-green-500';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">NGO Dashboard</h1>
          <button
            onClick={() => setShowCreateNeed(true)}
            className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
          >
            Create Need
          </button>
        </div>

        {showCreateNeed && <CreateNeed onClose={() => setShowCreateNeed(false)} />}

        <div className="mt-8">
          <h2 className="text-2xl font-bold mb-4">Your Needs</h2>
          {needs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {needs.map((need) => (
                <div key={need.id} className="bg-white p-6 rounded-lg shadow-md">
                  <div className={`w-full h-2 rounded-t-lg ${getUrgencyColor(need.urgency)}`}></div>
                  <div className="flex justify-between items-center mt-4">
                    <h3 className="text-xl font-bold">{need.title}</h3>
                    <div className="text-sm font-bold text-gray-700">
                      Priority: {need.priorityScore}
                    </div>
                  </div>
                  <p className="text-gray-700 mt-2">{need.description}</p>
                  <div className="mt-4">
                    <span className="font-bold">Impact Estimate:</span> {need.impactEstimate} people
                  </div>
                  <div className="mt-4">
                    <span className="font-bold">Urgency:</span>
                    <span className={`ml-2 px-2 py-1 text-sm text-white rounded ${getUrgencyColor(need.urgency)}`}>
                      {need.urgency}
                    </span>
                  </div>
                  <div className="mt-2">
                    <span className="font-bold">Location:</span> {need.location}
                  </div>
                  <div className="mt-2">
                    <span className="font-bold">Required Volunteers:</span> {need.requiredVolunteers}
                  </div>
                  {need.reasoning && need.reasoning.length > 0 && (
                    <div className="mt-4">
                      <h4 className="font-bold">Why this is urgent:</h4>
                      <ul className="list-disc list-inside text-gray-700">
                        {need.reasoning.map((reason, index) => (
                          <li key={index}>{reason}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">You have not created any needs yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default NgoDashboard;
