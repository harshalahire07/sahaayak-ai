import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db, functions } from '../firebase/config';
import { collection, query, where, onSnapshot, doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';

const VolunteerDashboard = () => {
  const [openNeeds, setOpenNeeds] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [userProfile, setUserProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const user = auth.currentUser;
  const navigate = useNavigate();

  const recommendNeeds = httpsCallable(functions, 'recommendNeeds');

  const getRecommendations = useCallback(async (profile, needs) => {
    if (!profile || !needs || needs.length === 0) return;
    try {
      const result = await recommendNeeds({ volunteerProfile: profile, needs });
      const recommendedData = result.data.map(rec => {
          const need = needs.find(n => n.id === rec.needId);
          return { ...need, ...rec };
      });
      setRecommendations(recommendedData);
    } catch (error) {
      console.error("Error getting recommendations:", error);
    }
  }, [recommendNeeds]);

  useEffect(() => {
    if (user) {
      const userDocRef = doc(db, 'users', user.uid);
      const unsubscribeUser = onSnapshot(userDocRef, (doc) => {
        if (doc.exists()) {
          setUserProfile(doc.data());
        }
        setIsLoading(false);
      });

      const openNeedsQuery = query(collection(db, 'needs'), where('status', '==', 'open'));
      const unsubscribeOpenNeeds = onSnapshot(openNeedsQuery, (snapshot) => {
        const needsData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
        setOpenNeeds(needsData);
        if (userProfile) {
            getRecommendations(userProfile, needsData);
        }
      });

      const myTasksQuery = query(collection(db, 'needs'), where('assignedVolunteers', 'array-contains', user.uid));
      const unsubscribeMyTasks = onSnapshot(myTasksQuery, (snapshot) => {
        const tasksData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
        setMyTasks(tasksData);
      });

      return () => {
        unsubscribeUser();
        unsubscribeOpenNeeds();
        unsubscribeMyTasks();
      };
    } else {
      navigate('/login');
    }
  }, [user, navigate, userProfile, getRecommendations]);

  const handleAcceptTask = async (needId) => {
    if (user) {
      const needRef = doc(db, 'needs', needId);
      try {
        await updateDoc(needRef, {
          status: 'in_progress',
          assignedVolunteers: arrayUnion(user.uid)
        });
        alert('Task accepted!');
      } catch (error) {
        console.error("Error accepting task:", error);
      }
    }
  };

  const handleCompleteTask = async (needId) => {
    const needRef = doc(db, 'needs', needId);
    try {
        await updateDoc(needRef, { status: 'completed' });
        alert('Task marked as completed!');
    } catch (error) {
        console.error("Error completing task:", error);
    }
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      default: return 'bg-green-500';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'bg-gray-500';
      case 'in_progress': return 'bg-yellow-500';
      case 'completed': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const renderNeedCard = (need, type) => (
    <div key={need.id} className="bg-white p-6 rounded-lg shadow-md flex flex-col justify-between">
      <div>
        <div className={`w-full h-2 rounded-t-lg ${getUrgencyColor(need.urgency)}`}></div>
        <div className="flex justify-between items-center mt-4">
          <h3 className="text-xl font-bold">{need.title}</h3>
          {type !== 'open' && (
            <div className={`text-sm font-bold text-white px-2 py-1 rounded ${getStatusColor(need.status)}`}>
                {need.status}
            </div>
          )}
        </div>
        <p className="text-gray-700 mt-2">{need.description}</p>

        {type === 'recommendation' && (
            <div className="p-4 mt-4 bg-purple-50 border border-purple-200 rounded-lg">
                 <h4 className="text-md font-bold mb-2 flex items-center">AI Recommendation <span className="ml-2 px-2 py-0.5 text-xs font-semibold bg-purple-200 text-purple-800 rounded-full">Powered by Google Gemini</span></h4>
                <div className="font-bold">Fit Score: {need.fitScore}%</div>
                <p className="mt-1 text-sm text-gray-600 italic">"{need.explanation}"</p>
            </div>
        )}
        
        <div className="p-4 mt-4 bg-gray-50 border border-gray-200 rounded-lg">
            <h4 className="text-md font-bold mb-2 text-gray-800">AI Insights</h4>
            <div className="grid grid-cols-2 gap-4 mb-2">
                <div className="text-center">
                    <div className="text-3xl font-bold text-gray-700">{need.priority_score}</div>
                    <div className="text-xs text-gray-500">Priority Score</div>
                </div>
                <div className="text-center">
                    <div className="text-3xl font-bold text-gray-700">{need.impact_estimate}</div>
                    <div className="text-xs text-gray-500">Impact Estimate</div>
                </div>
            </div>
            <h5 className="font-bold text-sm">Reasoning:</h5>
            <ul className="list-disc list-inside text-xs text-gray-600">
                {need.reasoning?.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
        </div>

        <div className="mt-2"><span className="font-bold">Location:</span> {need.location}</div>
        <div className="mt-2"><span className="font-bold">Required Skills:</span> {need.required_skills?.join(', ') || 'None'}</div>
      </div>
      <div className="mt-4">
        {type === 'recommendation' || type === 'open' ? (
            <button onClick={() => handleAcceptTask(need.id)} className="w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600">
                Accept Task
            </button>
        ) : type === 'my-task' && need.status === 'in_progress' ? (
            <button onClick={() => handleCompleteTask(need.id)} className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600">
                Mark as Completed
            </button>
        ) : null}
      </div>
    </div>
  );

  if (isLoading) {
    return <div className="min-h-screen bg-gray-100 flex items-center justify-center"><p>Loading...</p></div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto bg-white p-6 rounded-lg shadow-md">
        <h1 className="text-3xl font-bold mb-6">Volunteer Dashboard</h1>
        
        <h2 className="text-2xl font-bold mt-8 mb-4">Recommended For You</h2>
        {recommendations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendations.map(rec => renderNeedCard(rec, 'recommendation'))}
            </div>
        ) : (
            <p>No specific recommendations for you right now, but feel free to browse the open needs!</p>
        )}

        <h2 className="text-2xl font-bold mt-8 mb-4">My Tasks</h2>
        {myTasks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myTasks.map(task => renderNeedCard(task, 'my-task'))}
            </div>
        ) : (
            <p>You have not accepted any tasks yet.</p>
        )}

        <h2 className="text-2xl font-bold mt-8 mb-4">All Open Needs</h2>
        {openNeeds.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {openNeeds.map(need => renderNeedCard(need, 'open'))}
            </div>
        ) : (
            <p>No open needs at the moment. Check back soon!</p>
        )}
      </div>
    </div>
  );
};

export default VolunteerDashboard;
