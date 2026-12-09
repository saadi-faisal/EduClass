import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, PlusCircle, LogIn } from 'lucide-react';
import { api } from '../services/api.js';
import { useApp } from '../services/AppContext.jsx';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ClassCard from '../components/ClassCard.jsx';
import Modal from '../components/Modal.jsx';
import Button from '../components/Button.jsx';

export default function Classes() {
  const { user, showToast } = useApp();
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showJoin, setShowJoin] = useState(false);
  const [code, setCode] = useState('');
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState('');

  const isTeacher = user.role === 'teacher';

  // Get all classes from the backend
  useEffect(() => {
    api('/classes')
      .then(setClasses)
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, []);

  const handleJoin = async (e) => {
    e.preventDefault();
    setError('');
    setJoining(true);
    try {
      const data = await api('/classes/join', { method: 'POST', body: { classCode: code } });
      showToast(data.message);
      navigate('/class/' + data.classId);
    } catch (err) {
      setError(err.message);
    }
    setJoining(false);
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>My Classes</h1>
          <p className="muted">{isTeacher ? 'Classes you teach' : 'Classes you have joined'}</p>
        </div>
        {isTeacher ? (
          <Link to="/create-class" className="btn btn-primary"><PlusCircle size={18} /> Create Class</Link>
        ) : (
          <button className="btn btn-primary" onClick={() => setShowJoin(true)}><LogIn size={18} /> Join Class</button>
        )}
      </div>

      {loading ? (
        <Loader text="Loading classes..." />
      ) : classes.length === 0 ? (
        <EmptyState icon={BookOpen} title="No classes yet" text={isTeacher ? 'Create a class and share its code with your students.' : 'Enter the class code from your teacher to join.'}>
          {isTeacher ? (
            <Link to="/create-class" className="btn btn-primary">Create Class</Link>
          ) : (
            <button className="btn btn-primary" onClick={() => setShowJoin(true)}>Join Class</button>
          )}
        </EmptyState>
      ) : (
        <div className="grid">
          {classes.map((c) => <ClassCard key={c._id} cls={c} />)}
        </div>
      )}

      {showJoin && (
        <Modal title="Join a Class" onClose={() => setShowJoin(false)}>
          <form onSubmit={handleJoin}>
            {error && <div className="error-box">{error}</div>}
            <div className="form-group">
              <label>Class Code</label>
              <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="EDU-8F92" autoFocus />
            </div>
            <Button loading={joining} loadingText="Joining..." type="submit" className="btn btn-primary btn-block">Join Class</Button>
          </form>
        </Modal>
      )}
    </div>
  );
}
