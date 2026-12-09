import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileCheck } from 'lucide-react';
import { api } from '../services/api.js';
import { useApp } from '../services/AppContext.jsx';
import { formatDate } from '../services/helpers.js';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import SubmissionList from '../components/SubmissionList.jsx';

export default function Submissions() {
  const { user, showToast } = useApp();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const isTeacher = user.role === 'teacher';

  // Teacher: all submissions for their assignments. Student: only their own.
  useEffect(() => {
    api('/submissions')
      .then(setSubmissions)
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  const handleGraded = (updated) => {
    setSubmissions(submissions.map((s) => (s._id === updated._id ? updated : s)));
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>{isTeacher ? 'Submissions' : 'My Submissions'}</h1>
          <p className="muted">{isTeacher ? 'Review and grade the work your students sent.' : 'Everything you have submitted so far.'}</p>
        </div>
      </div>

      {loading ? (
        <Loader text="Loading submissions..." />
      ) : submissions.length === 0 ? (
        <EmptyState icon={FileCheck} title="No submissions yet" text={isTeacher ? 'Submissions will appear when students send their work.' : 'Open an assignment to submit your first one.'}>
          {!isTeacher && <Link to="/assignments" className="btn btn-primary">View Assignments</Link>}
        </EmptyState>
      ) : isTeacher ? (
        <SubmissionList submissions={submissions} onGraded={handleGraded} showAssignment />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Assignment</th><th>Class</th><th>Submitted</th><th>Marks</th><th>Status</th></tr>
            </thead>
            <tbody>
              {submissions.map((s) => (
                <tr key={s._id}>
                  <td data-label="Assignment"><Link to={'/assignment/' + s.assignment._id}><strong>{s.assignment.title}</strong></Link></td>
                  <td data-label="Class">{s.assignment.class?.name}</td>
                  <td data-label="Submitted">{formatDate(s.submittedAt)}</td>
                  <td data-label="Marks">{s.status === 'graded' ? `${s.marks} / ${s.assignment.totalMarks}` : '-'}</td>
                  <td data-label="Status"><StatusBadge status={s.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
