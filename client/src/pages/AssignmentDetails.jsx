import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Award, User, BookOpen, FileText, Users, CheckCircle2, ClipboardList, FileCheck } from 'lucide-react';
import { api, downloadFile } from '../services/api.js';
import { useApp } from '../services/AppContext.jsx';
import { formatDate, percentage } from '../services/helpers.js';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Button from '../components/Button.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import SubmissionList from '../components/SubmissionList.jsx';

export default function AssignmentDetails() {
  const { id } = useParams();
  const { user, showToast } = useApp();
  const [assignment, setAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]); // teacher only
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Student form
  const [answer, setAnswer] = useState('');
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const isTeacher = user.role === 'teacher';

  const loadData = async () => {
    try {
      const data = await api('/assignments/single/' + id);
      setAssignment(data);
      if (isTeacher) setSubmissions(await api('/submissions/' + id));
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!answer.trim() && !file) return showToast('Please write an answer or attach a file', 'error');

    // FormData is needed because we may send a file
    const formData = new FormData();
    formData.append('assignmentId', id);
    formData.append('answer', answer);
    if (file) formData.append('file', file);

    setSubmitting(true);
    try {
      await api('/submissions', { method: 'POST', body: formData });
      showToast('Assignment submitted successfully!');
      await loadData(); // reload so the page shows the submission
    } catch (err) {
      showToast(err.message, 'error');
    }
    setSubmitting(false);
  };

  // Replace a submission in the list after it is graded
  const handleGraded = (updated) => {
    setSubmissions(submissions.map((s) => (s._id === updated._id ? updated : s)));
  };

  if (loading) return <Loader text="Loading assignment..." />;
  if (error) {
    return (
      <EmptyState icon={ClipboardList} title="Assignment not available" text={error}>
        <Link to="/assignments" className="btn btn-primary">Back to Assignments</Link>
      </EmptyState>
    );
  }

  const mine = assignment.mySubmission;
  const graded = submissions.filter((s) => s.status === 'graded').length;
  const overdue = new Date(assignment.dueDate) < new Date();

  return (
    <div>
      <div className="detail-card">
        <div className="assignment-top">
          <h1>{assignment.title}</h1>
          {!isTeacher && <StatusBadge status={assignment.status} />}
        </div>
        <div className="assignment-meta big">
          <span><BookOpen size={16} /> <Link to={'/class/' + assignment.class._id}>{assignment.class.name}</Link></span>
          <span><User size={16} /> {assignment.teacher.name}</span>
          <span className={overdue && !isTeacher && assignment.status === 'pending' ? 'overdue' : ''}><Calendar size={16} /> Due {formatDate(assignment.dueDate)}</span>
          <span><Award size={16} /> {assignment.totalMarks} marks</span>
        </div>
        <p className="detail-text">{assignment.description || 'No description provided.'}</p>
      </div>

      {/* TEACHER: statistics + submissions */}
      {isTeacher && (
        <>
          <div className="stats-grid">
            <div className="stat-card stat-blue"><div className="stat-icon"><Users size={24} /></div><div><h3>{assignment.studentCount}</h3><p>Students in class</p></div></div>
            <div className="stat-card stat-orange"><div className="stat-icon"><FileCheck size={24} /></div><div><h3>{submissions.length}</h3><p>Submitted</p></div></div>
            <div className="stat-card stat-green"><div className="stat-icon"><CheckCircle2 size={24} /></div><div><h3>{graded}</h3><p>Graded</p></div></div>
            <div className="stat-card stat-purple"><div className="stat-icon"><ClipboardList size={24} /></div><div><h3>{Math.max(assignment.studentCount - submissions.length, 0)}</h3><p>Not submitted yet</p></div></div>
          </div>
          <div className="section-head"><h2>Submissions</h2></div>
          {submissions.length === 0 ? (
            <EmptyState icon={FileCheck} title="No submissions yet" text="Student submissions will appear here." />
          ) : (
            <SubmissionList submissions={submissions} onGraded={handleGraded} />
          )}
        </>
      )}

      {/* STUDENT: submission form, or the submitted work and grade */}
      {!isTeacher && !mine && (
        <form className="form-card" onSubmit={handleSubmit}>
          <h3>Submit your work</h3>
          <div className="form-group">
            <label>Answer / Submission Text</label>
            <textarea rows="6" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Write your answer here..." />
          </div>
          <div className="form-group">
            <label>Attach a file (optional, max 5 MB)</label>
            <input type="file" onChange={(e) => setFile(e.target.files[0])} />
          </div>
          <Button loading={submitting} loadingText="Submitting..." type="submit" className="btn btn-accent btn-lg">Submit Assignment</Button>
        </form>
      )}

      {!isTeacher && mine && (
        <div className="form-card">
          <h3>Your submission</h3>
          <small className="muted">Submitted on {formatDate(mine.submittedAt)}</small>
          <div className="answer-box">
            <p>{mine.answer || 'No text answer.'}</p>
            {mine.fileUrl && <button type="button" onClick={() => downloadFile(mine.fileUrl, mine.fileName).catch((error) => showToast(error.message, 'error'))} className="file-link file-download"><FileText size={14} /> Open attached file</button>}
          </div>
          {mine.status === 'graded' ? (
            <div className="grade-box">
              <div className="grade-score">{mine.marks} <span>/ {assignment.totalMarks}</span></div>
              <div className="grade-percent">{percentage(mine.marks, assignment.totalMarks)}%</div>
              <div>
                <small className="muted">Teacher feedback</small>
                <p>{mine.feedback || 'No feedback was added.'}</p>
              </div>
            </div>
          ) : (
            <p className="muted">Your teacher has not graded this yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
