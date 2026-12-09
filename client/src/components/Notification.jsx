import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Megaphone, ClipboardList, Award, FileCheck, Users } from 'lucide-react';
import { api } from '../services/api.js';
import { formatDate } from '../services/helpers.js';

const icons = { post: Megaphone, assignment: ClipboardList, grade: Award, submission: FileCheck, class: Users };

// Bell icon with a dropdown list of notifications from the database
export default function Notification() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);

  const loadNotifications = async () => {
    try {
      setItems(await api('/notifications'));
    } catch (error) {
      // ignore: the bell just stays empty
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const unread = items.filter((n) => !n.isRead).length;

  const toggle = async () => {
    if (!open) await loadNotifications();
    setOpen(!open);
  };

  const markAllRead = async () => {
    await api('/notifications/read', { method: 'PUT' });
    setItems(items.map((n) => ({ ...n, isRead: true })));
  };

  return (
    <div className="notif-wrap">
      <button className="icon-btn" onClick={toggle} aria-label="Notifications">
        <Bell size={22} />
        {unread > 0 && <span className="notif-count">{unread}</span>}
      </button>

      {open && (
        <div className="notif-panel">
          <div className="notif-head">
            <strong>Notifications</strong>
            {unread > 0 && <button className="link-btn" onClick={markAllRead}>Mark all read</button>}
          </div>
          {items.length === 0 && <p className="notif-empty">No notifications yet</p>}
          {items.map((n) => {
            const Icon = icons[n.type] || Bell;
            return (
              <Link key={n._id} to={n.link || '/dashboard'} className={'notif-item' + (n.isRead ? '' : ' unread')} onClick={() => setOpen(false)}>
                <span className={'notif-icon type-' + n.type}><Icon size={16} /></span>
                <span>
                  <span className="notif-text">{n.message}</span>
                  <small>{formatDate(n.createdAt)}</small>
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
