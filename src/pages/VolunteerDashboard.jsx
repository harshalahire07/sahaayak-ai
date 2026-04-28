import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase/config';
import { collection, query, where, onSnapshot, doc, updateDoc, arrayUnion, getDoc } from 'firebase/firestore';

const VolunteerDashboard = () => {
  const [needs, setNeeds] = useState([]);
  const [userSkills, setUserSkills] = useState([]);
  const user = auth.currentUser;
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      const userDocRef = doc(db, 'users', user.uid);
      const getUserSkills = async () => {
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          setUserSkills(userDoc.data().skills || []);
        }
      };
      getUserSkills();

      const q = query(collection(db, 'needs'), where('status', '==', 'open'));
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

  const handleAcceptTask = async (needId) => {
    if (user) {
      const taskRef = doc(db, 'tasks', `${needId}_${user.uid}`);
      const needRef = doc(db, 'needs', needId);

      try {
        await updateDoc(taskRef, { 
          assignedVolunteers: arrayUnion(user.uid)
        }, { merge: true });

        // You might want to update the need's status or list of volunteers here as well

        alert('Task accepted!');
      } catch (error) {
        console.error("Error accepting task:", error);
      }
    }
  };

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
        <h1 className="text-3xl font-bold mb-6">Volunteer Dashboard</h1>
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
                <span className="font-bold">Required Skills:</span> {need.requiredSkills.join(', ')}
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
              <button 
                onClick={() => handleAcceptTask(need.id)}
                className="mt-4 w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600"
              >
                Accept Task
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default VolunteerDashboard;
