import { useState, useEffect } from 'react';
import { auth, db } from '../firebase/config';
import { collection, query, where, onSnapshot, getDoc, doc } from 'firebase/firestore';
import CreateNeed from '../components/CreateNeed';

const NgoDashboard = () => {
  const [needs, setNeeds] = useState([]);
  const [showCreateNeed, setShowCreateNeed] = useState(false);
  const user = auth.currentUser;

  useEffect(() => {
    if (user) {
      const q = query(collection(db, 'needs'), where('createdBy', '==', user.uid));
      const unsubscribe = onSnapshot(q, async (querySnapshot) => {
        const needsData = [];
        for (const needDoc of querySnapshot.docs) {
            const need = { ...needDoc.data(), id: needDoc.id };
            let assignedVolunteersData = [];
            if (need.assignedVolunteers && need.assignedVolunteers.length > 0) {
                const volunteerPromises = need.assignedVolunteers.map(uid => getDoc(doc(db, 'users', uid)));
                const volunteerDocs = await Promise.all(volunteerPromises);
                assignedVolunteersData = volunteerDocs.map(vDoc => vDoc.exists() ? vDoc.data() : { name: 'Unknown' });
            }
            needsData.push({ ...need, assignedVolunteersData });
        }
        setNeeds(needsData);
      });
      return () => unsubscribe();
    }
  }, [user]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'open':
        return 'bg-green-500';
      case 'in_progress':
        return 'bg-yellow-500';
      case 'completed':
        return 'bg-blue-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">NGO Dashboard</h1>
          <button 
            onClick={() => setShowCreateNeed(true)}
            className="bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600"
          >
            Create Need
          </button>
        </div>
        {showCreateNeed && <CreateNeed onClose={() => setShowCreateNeed(false)} />}
        <h2 className="text-2xl font-bold mb-4">My Needs</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {needs.map((need) => (
            <div key={need.id} className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex justify-between items-center">
                    <h3 className="text-xl font-bold">{need.title}</h3>
                    <span className={`px-2 py-1 text-sm text-white rounded ${getStatusColor(need.status)}`}>
                        {need.status}
                    </span>
                </div>
              <p className="text-gray-700 mt-2">{need.description}</p>
              <div className="mt-4">
                <span className="font-bold">Urgency:</span> {need.urgency}
              </div>
              <div className="mt-2">
                <span className="font-bold">Location:</span> {need.location}
              </div>
              <div className="mt-4">
                <h4 className="font-bold">Assigned Volunteers:</h4>
                {need.assignedVolunteersData && need.assignedVolunteersData.length > 0 ? (
                    <ul className="list-disc list-inside">
                        {need.assignedVolunteersData.map((v, i) => <li key={i}>{v.name}</li>)}
                    </ul>
                ) : (
                    <p>No volunteers assigned yet.</p>
                )}
                </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default NgoDashboard;
