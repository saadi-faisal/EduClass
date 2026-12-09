import { Trash2 } from 'lucide-react';
import Avatar from './Avatar.jsx';
import CommentSection from './CommentSection.jsx';
import { formatDate } from '../services/helpers.js';

export default function PostCard({ post, canDelete, onDelete }) {
  return (
    <article className="post-card">
      <div className="post-head">
        <Avatar name={post.teacher.name} size={44} />
        <div>
          <strong>{post.teacher.name}</strong>
          <small>{formatDate(post.createdAt)}</small>
        </div>
        {canDelete && (
          <button className="icon-btn danger" onClick={() => onDelete(post._id)} aria-label="Delete post">
            <Trash2 size={18} />
          </button>
        )}
      </div>
      <h3>{post.title}</h3>
      <p className="post-text">{post.description}</p>
      <CommentSection postId={post._id} />
    </article>
  );
}
