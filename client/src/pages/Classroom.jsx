import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { BookOpen, Megaphone, ClipboardList, Users, Info, Copy, User, PlusCircle } from 'lucide-react';
import { api } from '../services/api.js';
import { useApp } from '../services/AppContext.jsx';
import { colorFor } from '../services/helpers.js';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Button from '../components/Button.jsx';
import Modal from '../components/Modal.jsx';
import Avatar from '../components/Avatar.jsx';
import PostCard from '../components/PostCard.jsx';
import AssignmentCard from '../components/AssignmentCard.jsx';

export default function Classroom() {
  const { id } = useParams();
  const { user, showToast } = useApp();
  const [cls, setCls] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('stream');

  // Get this class from the backend
  useEffect(() => {
    api('/classes/' + id)
      .then(setCls)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loader text="Loading classroom..." />;
  if (error) {
    return (
      <EmptyState icon={BookOpen} title="Classroom not available" text={error}>
        <Link to="/classes" className="btn btn-primary">Back to My Classes</Link>
      </EmptyState>
    );
  }

  const isTeacher = user.role === 'teacher';
  const copyCode = () => {
    navigator.clipboard?.writeText(cls.classCode);
    showToast('Class code copied!');
  };

  const tabs = [
    { key: 'stream', label: 'Stream', icon: Megaphone },
    { key: 'assignments', label: 'Assignments', icon: ClipboardList },
    { key: 'people', label: 'People', icon: Users },
    { key: 'about', label: 'About', icon: Info },
  ];

  return (
    <div>
      {/* Classroom header */}
      <div className={'classroom-header banner-' + colorFor(cls.classCode)}>
        <span className="subject-chip">{cls.subject}</span>
        <h1>{cls.name}</h1>
        <p>{cls.description}</p>
        <div className="classroom-info">
          <span><User size={16} /> {cls.teacher.name}</span>
          <button className="code-chip code-copy" onClick={copyCode} title="Copy code"><Copy size={14} /> {cls.classCode}</button>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button key={t.key} className={'tab' + (tab === t.key ? ' active' : '')} onClick={() => setTab(t.key)}>
              <Icon size={17} /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'stream' && <StreamTab classId={cls._id} isTeacher={isTeacher} />}
      {tab === 'assignments' && <AssignmentsTab classId={cls._id} isTeacher={isTeacher} />}
      {tab === 'people' && <PeopleTab cls={cls} />}
      {tab === 'about' && <AboutTab cls={cls} />}
    </div>
  );
}

// ---------- Stream: posts + comments ----------
function StreamTab({ classId, isTeacher }) {
  const { showToast } = useApp();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    api('/posts/' + classId)
      .then(setPosts)
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [classId]);

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return showToast('Please fill all fields', 'error');
    setPublishing(true);
    try {
      const post = await api('/posts', { method: 'POST', body: { classId, title, description } });
      setPosts([post, ...posts]); // show the new post at the top immediately
      setTitle('');
      setDescription('');
      showToast('Post published!');
    } catch (err) {
      showToast(err.message, 'error');
    }
    setPublishing(false);
  };

  const handleDelete = async (postId) => {
    if (!window.confirm('Delete this post and its comments?')) return;
    try {
      await api('/posts/' + postId, { method: 'DELETE' });
      setPosts(posts.filter((p) => p._id !== postId));
      showToast('Post deleted');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="stream">
      {isTeacher && (
        <form className="form-card" onSubmit={handlePublish}>
          <h3>Share with your class</h3>
          <div className="form-group">
            <label>Post Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Quiz on Monday" />
          </div>
          <div className="form-group">
            <label>Post Description</label>
            <textarea rows="3" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Write your announcement..." />
          </div>
          <Button loading={publishing} loadingText="Publishing..." type="submit">Publish Post</Button>
        </form>
      )}

      {loading ? (
        <Loader text="Loading posts..." />
      ) : posts.length === 0 ? (
        <EmptyState icon={Megaphone} title="No announcements yet" text={isTeacher ? 'Publish your first post above.' : 'Your teacher has not posted anything yet.'} />
      ) : (
        posts.map((p) => <PostCard key={p._id} post={p} canDelete={isTeacher} onDelete={handleDelete} />)
      )}
    </div>
  );
}

// ---------- Assignments of this class ----------
function AssignmentsTab({ classId, isTeacher }) {
  const { user, showToast } = useApp();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', dueDate: '', totalMarks: '' });
  const [saving, setSaving] = useState(false);

  const loadAssignments = () => {
    api('/assignments/' + classId)
      .then(setAssignments)
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(loadAssignments, [classId]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title || !form.dueDate || !form.totalMarks) return showToast('Please fill all fields', 'error');
    setSaving(true);
    try {
      await api('/assignments', { method: 'POST', body: { ...form, classId } });
      showToast('Assignment created!');
      setShowForm(false);
      setForm({ title: '', description: '', dueDate: '', totalMarks: '' });
      loadAssignments(); // reload the list from the database
    } catch (err) {
      showToast(err.message, 'error');
    }
    setSaving(false);
  };

  return (
    <div>
      {isTeacher && (
        <div className="tab-actions">
          <button className="btn btn-primary" onClick={() => setShowForm(true)}><PlusCircle size={18} /> Create Assignment</button>
        </div>
      )}

      {loading ? (
        <Loader text="Loading assignments..." />
      ) : assignments.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No assignments available" text={isTeacher ? 'Create the first assignment for this class.' : 'Nothing has been assigned yet.'}>
          {isTeacher && <button className="btn btn-primary" onClick={() => setShowForm(true)}>Create Assignment</button>}
        </EmptyState>
      ) : (
        <div className="grid">
          {assignments.map((a) => <AssignmentCard key={a._id} assignment={a} role={user.role} />)}
        </div>
      )}

      {showForm && (
        <Modal title="Create Assignment" onClose={() => setShowForm(false)}>
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label>Assignment Title</label>
              <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Build a calculator" />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea name="description" rows="3" value={form.description} onChange={handleChange} placeholder="Explain what students must do" />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Due Date</label>
                <input type="datetime-local" name="dueDate" value={form.dueDate} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Total Marks</label>
                <input type="number" min="1" name="totalMarks" value={form.totalMarks} onChange={handleChange} placeholder="e.g. 20" />
              </div>
            </div>
            <Button loading={saving} loadingText="Creating..." type="submit" className="btn btn-primary btn-block">Create Assignment</Button>
          </form>
        </Modal>
      )}
    </div>
  );
}

// ---------- People ----------
function PeopleTab({ cls }) {
  return (
    <div className="form-card">
      <h3 className="people-title">Teacher</h3>
      <div className="person">
        <Avatar name={cls.teacher.name} size={42} />
        <div><strong>{cls.teacher.name}</strong><small>{cls.teacher.email}</small></div>
      </div>
      <h3 className="people-title">Students ({cls.students.length})</h3>
      {cls.students.length === 0 && <p className="muted">No students have joined yet. Share the code <strong>{cls.classCode}</strong>.</p>}
      {cls.students.map((s) => (
        <div className="person" key={s._id}>
          <Avatar name={s.name} size={42} />
          <div><strong>{s.name}</strong><small>{s.email}</small></div>
        </div>
      ))}
    </div>
  );
}

// ---------- About ----------
function AboutTab({ cls }) {
  return (
    <div className="form-card about-list">
      <div><small>Subject</small><p>{cls.subject}</p></div>
      <div><small>Description</small><p>{cls.description || 'No description yet.'}</p></div>
      <div><small>Class code</small><p><span className="code-chip dark">{cls.classCode}</span></p></div>
      <div><small>Teacher</small><p>{cls.teacher.name}</p></div>
    </div>
  );
}
