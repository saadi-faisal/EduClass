import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList } from 'lucide-react';
import { api } from '../services/api.js';
import { useApp } from '../services/AppContext.jsx';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import AssignmentCard from '../components/AssignmentCard.jsx';

export default function Assignments() {
  const { user, showToast } = useApp();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Get assignments from all my classes
  useEffect(() => {
    api('/assignments')
      .then(setAssignments)
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Assignments</h1>
          <p className="muted">{user.role === 'teacher' ? 'Assignments you created. Create new ones inside a classroom.' : 'Assignments from all your classes'}</p>
        </div>
      </div>
      {loading ? (
        <Loader text="Loading assignments..." />
      ) : assignments.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No assignments available" text="Assignments will appear here once they are created.">
          <Link to="/classes" className="btn btn-primary">Go to My Classes</Link>
        </EmptyState>
      ) : (
        <div className="grid">
          {assignments.map((a) => <AssignmentCard key={a._id} assignment={a} role={user.role} />)}
        </div>
      )}
    </div>
  );
}
