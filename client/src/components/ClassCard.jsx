import { Link } from 'react-router-dom';
import { User, Users } from 'lucide-react';
import { colorFor } from '../services/helpers.js';

export default function ClassCard({ cls }) {
  return (
    <div className="class-card">
      <div className={'class-banner banner-' + colorFor(cls.classCode)}>
        <span className="subject-chip">{cls.subject}</span>
        <h3>{cls.name}</h3>
      </div>
      <div className="class-body">
        <p className="teacher-line"><User size={15} /> {cls.teacher?.name}</p>
        <p className="class-desc">{cls.description || 'No description yet.'}</p>
        <div className="class-meta">
          <span><Users size={15} /> {cls.studentCount} students</span>
          <span className="code-chip">{cls.classCode}</span>
        </div>
        <Link className="btn btn-primary btn-block" to={'/class/' + cls._id}>View Classroom</Link>
      </div>
    </div>
  );
}
