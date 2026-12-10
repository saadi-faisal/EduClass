import { useState } from 'react';
import { FileText } from 'lucide-react';
import Modal from './Modal.jsx';
import Button from './Button.jsx';
import StatusBadge from './StatusBadge.jsx';
import { api, downloadFile } from '../services/api.js';
import { useApp } from '../services/AppContext.jsx';
import { formatDate } from '../services/helpers.js';

// Teacher's table of student submissions with a "Grade" button
export default function SubmissionList({ submissions, onGraded, showAssignment }) {
  const { showToast } = useApp();
  const [selected, setSelected] = useState(null); // submission being graded
  const [marks, setMarks] = useState('');
  const [feedback, setFeedback] = useState('');
  const [saving, setSaving] = useState(false);

  const openGrade = (s) => {
    setSelected(s);
    setMarks(s.marks ?? '');
    setFeedback(s.feedback || '');
  };

  const saveGrade = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api('/submissions/' + selected._id + '/grade', { method: 'PUT', body: { marks, feedback } });
      onGraded(updated);
      showToast('Grade saved!');
      setSelected(null);
    } catch (error) {
      showToast(error.message, 'error');
    }
    setSaving(false);
  };

  return (
    <>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Student</th>
              {showAssignment && <th>Assignment</th>}
              <th>Submitted</th>
              <th>Submission</th>
              <th>Marks</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {submissions.map((s) => (
              <tr key={s._id}>
                <td data-label="Student">
                  <strong>{s.student.name}</strong>
                  <br />
                  <small className="muted">{s.student.email}</small>
                </td>
                {showAssignment && (
                  <td data-label="Assignment">
                    {s.assignment.title}
                    <br />
                    <small className="muted">{s.assignment.class?.name}</small>
                  </td>
                )}
                <td data-label="Submitted">{formatDate(s.submittedAt)}</td>
                <td data-label="Submission" className="answer-cell">
                  {s.answer ? s.answer.slice(0, 70) + (s.answer.length > 70 ? '...' : '') : <span className="muted">No text</span>}
                  {s.fileUrl && (
                    <button type="button" onClick={() => downloadFile(s.fileUrl, s.fileName).catch((error) => showToast(error.message, 'error'))} className="file-link file-download"><FileText size={14} /> File</button>
                  )}
                </td>
                <td data-label="Marks">{s.status === 'graded' ? `${s.marks} / ${s.assignment.totalMarks}` : '-'}</td>
                <td data-label="Status"><StatusBadge status={s.status} /></td>
                <td data-label="">
                  <button className="btn btn-primary btn-sm" onClick={() => openGrade(s)}>{s.status === 'graded' ? 'Edit Grade' : 'Grade'}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <Modal title={'Grade: ' + selected.student.name} onClose={() => setSelected(null)}>
          <div className="answer-box">
            <small className="muted">Submitted answer</small>
            <p>{selected.answer || 'No text answer.'}</p>
            {selected.fileUrl && <button type="button" onClick={() => downloadFile(selected.fileUrl, selected.fileName).catch((error) => showToast(error.message, 'error'))} className="file-link file-download"><FileText size={14} /> Open attached file</button>}
          </div>
          <form onSubmit={saveGrade}>
            <div className="form-group">
              <label>Obtained marks (out of {selected.assignment.totalMarks})</label>
              <input type="number" min="0" max={selected.assignment.totalMarks} value={marks} onChange={(e) => setMarks(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Feedback (optional)</label>
              <textarea rows="3" value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Well done! Next time..." />
            </div>
            <Button loading={saving} loadingText="Saving..." type="submit" className="btn btn-primary btn-block">Save Grade</Button>
          </form>
        </Modal>
      )}
    </>
  );
}
