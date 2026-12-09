import { Link } from 'react-router-dom';
import { Calendar, Award, User } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';
import { formatDate } from '../services/helpers.js';

export default function AssignmentCard({ assignment, role }) {
  const overdue = new Date(assignment.dueDate) < new Date() && assignment.status === 'pending';

  return (
    <div className="assignment-card">
      <div className="assignment-top">
        <h3>{assignment.title}</h3>
        {role === 'student' ? (
          <StatusBadge status={assignment.status} />
        ) : (
          <span className="badge badge-submitted">{assignment.submissionCount} submitted</span>
        )}
      </div>
      {assignment.class?.name && <p className="class-line">{assignment.class.name}</p>}
      <p className="assignment-desc">{assignment.description || 'No description.'}</p>
      <div className="assignment-meta">
        <span className={overdue ? 'overdue' : ''}><Calendar size={15} /> Due {formatDate(assignment.dueDate)}</span>
        <span><Award size={15} /> {assignment.totalMarks} marks</span>
        <span><User size={15} /> {assignment.teacher?.name}</span>
      </div>
      <div className="card-actions">
        {role === 'student' ? (
          <>
            <Link className="btn btn-outline btn-sm" to={'/assignment/' + assignment._id}>View Assignment</Link>
            {assignment.status === 'pending' && (
              <Link className="btn btn-accent btn-sm" to={'/assignment/' + assignment._id}>Submit Assignment</Link>
            )}
          </>
        ) : (
          <Link className="btn btn-primary btn-sm" to={'/assignment/' + assignment._id}>View Submissions</Link>
        )}
      </div>
    </div>
  );
}
