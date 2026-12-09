import { useState, useEffect } from 'react';
import { Send } from 'lucide-react';
import { api } from '../services/api.js';
import { formatDate } from '../services/helpers.js';
import { useApp } from '../services/AppContext.jsx';
import Avatar from './Avatar.jsx';
import Button from './Button.jsx';

export default function CommentSection({ postId }) {
  const { showToast } = useApp();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  // Get the comments of this post from the backend
  useEffect(() => {
    api('/comments/' + postId)
      .then(setComments)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [postId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    try {
      const newComment = await api('/comments', { method: 'POST', body: { postId, comment: text } });
      setComments([...comments, newComment]); // show it immediately
      setText('');
    } catch (error) {
      showToast(error.message, 'error');
    }
    setSending(false);
  };

  return (
    <div className="comments">
      <h4>{comments.length} {comments.length === 1 ? 'comment' : 'comments'}</h4>
      {loading && <p className="muted">Loading comments...</p>}
      {comments.map((c) => (
        <div className="comment" key={c._id}>
          <Avatar name={c.user.name} size={32} />
          <div className="comment-bubble">
            <strong>{c.user.name}</strong>
            {c.user.role === 'teacher' && <span className="badge badge-teacher">Teacher</span>}
            <small>{formatDate(c.createdAt)}</small>
            <p>{c.comment}</p>
          </div>
        </div>
      ))}
      <form className="comment-form" onSubmit={handleSubmit}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a comment..." />
        <Button loading={sending} loadingText="Sending..." type="submit" className="btn btn-primary btn-sm">
          <Send size={15} /> Comment
        </Button>
      </form>
    </div>
  );
}
