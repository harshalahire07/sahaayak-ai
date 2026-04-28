import { useNavigate } from 'react-router-dom';
import { auth, db } from './firebase/config';
import { doc, updateDoc } from 'firebase/firestore';

const RoleSelection = () => {
  const navigate = useNavigate();
  const user = auth.currentUser;

  const handleRoleSelection = async (role) => {
    if (user) {
      try {
        await updateDoc(doc(db, 'users', user.uid), { role });
        if (role === 'NGO') {
          navigate('/ngo-dashboard');
        } else {
          navigate('/volunteer-dashboard');
        }
      } catch (error) {
        console.error("Error updating role:", error);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md w-96 text-center">
        <h2 className="text-2xl font-bold mb-6">Choose Your Role</h2>
        <div className="flex justify-around">
          <button
            onClick={() => handleRoleSelection('NGO')}
            className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600"
          >
            NGO
          </button>
          <button
            onClick={() => handleRoleSelection('Volunteer')}
            className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600"
          >
            Volunteer
          </button>
        </div>
      </div>
    </div>
  );
};

export default RoleSelection;
