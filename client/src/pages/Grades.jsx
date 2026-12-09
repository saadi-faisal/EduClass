import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Award } from 'lucide-react';
import { api } from '../services/api.js';
import { useApp } from '../services/AppContext.jsx';
import { percentage } from '../services/helpers.js';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

export default function Grades() {
  const { showToast } = useApp();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Every assignment from my classes, with my marks and status
  useEffect(() => {
    api('/assignments')
      .then(setAssignments)
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  const gradedList = assignments.filter((a) => a.status === 'graded');
  const totalObtained = gradedList.reduce((sum, a) => sum + a.marks, 0);
  const totalPossible = gradedList.reduce((sum, a) => sum + a.totalMarks, 0);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Grades</h1>
          <p className="muted">Your marks for every assignment.</p>
        </div>
        {gradedList.length > 0 && (
          <div className="average-card">
            <small>Overall average</small>
            <strong>{percentage(totalObtained, totalPossible)}%</strong>
          </div>
        )}
      </div>

      {loading ? (
        <Loader text="Loading grades..." />
      ) : assignments.length === 0 ? (
        <EmptyState icon={Award} title="No grades yet" text="Join a class and complete assignments to see your grades.">
          <Link to="/classes" className="btn btn-primary">Go to My Classes</Link>
        </EmptyState>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Assignment</th><th>Class</th><th>Total Marks</th><th>Obtained Marks</th><th>Percentage</th><th>Status</th></tr>
            </thead>
            <tbody>
              {assignments.map((a) => (
                <tr key={a._id}>
                  <td data-label="Assignment"><Link to={'/assignment/' + a._id}><strong>{a.title}</strong></Link></td>
                  <td data-label="Class">{a.class?.name}</td>
                  <td data-label="Total Marks">{a.totalMarks}</td>
                  <td data-label="Obtained Marks">{a.status === 'graded' ? a.marks : '-'}</td>
                  <td data-label="Percentage">{a.status === 'graded' ? percentage(a.marks, a.totalMarks) + '%' : '-'}</td>
                  <td data-label="Status">
                    <StatusBadge status={a.status} label={a.status === 'submitted' ? 'Completed' : undefined} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
