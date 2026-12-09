import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Users, Megaphone, ClipboardList, CheckCircle2, Clock, FileCheck, PlusCircle } from 'lucide-react';
import { api } from '../services/api.js';
import { useApp } from '../services/AppContext.jsx';
import { formatDate } from '../services/helpers.js';
import Loader from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ClassCard from '../components/ClassCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

function StatCard({ icon: Icon, value, label, color }) {
  return (
    <div className={'stat-card stat-' + color}>
      <div className="stat-icon"><Icon size={24} /></div>
      <div>
        <h3>{value}</h3>
        <p>{label}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useApp();
  const [data, setData] = useState(null);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load numbers and classes from the backend
  useEffect(() => {
    Promise.all([api('/dashboard'), api('/classes')])
      .then(([dashboard, classList]) => {
        setData(dashboard);
        setClasses(classList);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader text="Loading dashboard..." />;
  if (error) return <div className="error-box">{error}</div>;

  const isTeacher = user.role === 'teacher';
  const stats = data.stats;
  const activityIcons = { post: Megaphone, assignment: ClipboardList, submission: FileCheck };

  return (
    <div>
      <div className="welcome-card">
        <div>
          <h1>Welcome back, {isTeacher ? 'Teacher' : 'Student'}!</h1>
          <p>Hello {user.name}. {isTeacher ? 'Here is what is happening in your classes.' : 'Here is what is new in your classes.'}</p>
        </div>
        {isTeacher ? (
          <Link to="/create-class" className="btn btn-light"><PlusCircle size={18} /> Create Class</Link>
        ) : (
          <Link to="/classes" className="btn btn-light"><BookOpen size={18} /> My Classes</Link>
        )}
      </div>

      {/* Statistics */}
      <div className="stats-grid">
        {isTeacher ? (
          <>
            <StatCard icon={BookOpen} value={stats.totalClasses} label="Total Classes" color="blue" />
            <StatCard icon={Users} value={stats.totalStudents} label="Total Students" color="purple" />
            <StatCard icon={Megaphone} value={stats.totalPosts} label="Total Posts" color="cyan" />
            <StatCard icon={ClipboardList} value={stats.totalAssignments} label="Total Assignments" color="orange" />
          </>
        ) : (
          <>
            <StatCard icon={BookOpen} value={stats.myClasses} label="My Classes" color="blue" />
            <StatCard icon={Megaphone} value={stats.newPosts} label="New Posts (7 days)" color="cyan" />
            <StatCard icon={Clock} value={stats.pending} label="Pending Assignments" color="orange" />
            <StatCard icon={CheckCircle2} value={stats.completed} label="Completed Assignments" color="green" />
          </>
        )}
      </div>

      {/* My classes */}
      <div className="section-head">
        <h2>My Classes</h2>
        <Link to="/classes" className="link-btn">View all</Link>
      </div>
      {classes.length === 0 ? (
        <EmptyState icon={BookOpen} title="No classes yet" text={isTeacher ? 'Create your first class to get started.' : 'Ask your teacher for a class code and join your first class.'}>
          <Link to={isTeacher ? '/create-class' : '/classes'} className="btn btn-primary">{isTeacher ? 'Create Class' : 'Join a Class'}</Link>
        </EmptyState>
      ) : (
        <div className="grid">
          {classes.slice(0, 3).map((c) => <ClassCard key={c._id} cls={c} />)}
        </div>
      )}

      {/* Teacher: recent activity */}
      {isTeacher && (
        <>
          <div className="section-head"><h2>Recent Activities</h2></div>
          {data.activities.length === 0 ? (
            <EmptyState icon={Megaphone} title="No activity yet" text="Posts, assignments and submissions will show up here." />
          ) : (
            <div className="list-card">
              {data.activities.map((a, i) => {
                const Icon = activityIcons[a.type];
                return (
                  <Link to={a.link} className="activity-item" key={i}>
                    <span className={'activity-icon act-' + a.type}><Icon size={18} /></span>
                    <span className="activity-text">{a.text}</span>
                    <small>{formatDate(a.date)}</small>
                  </Link>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Student: recent posts + upcoming assignments */}
      {!isTeacher && (
        <div className="two-col">
          <div>
            <div className="section-head"><h2>Recent Posts</h2></div>
            {data.recentPosts.length === 0 ? (
              <EmptyState icon={Megaphone} title="No announcements yet" />
            ) : (
              <div className="list-card">
                {data.recentPosts.map((p) => (
                  <Link to={'/class/' + p.class._id} className="activity-item" key={p._id}>
                    <span className="activity-icon act-post"><Megaphone size={18} /></span>
                    <span className="activity-text"><strong>{p.title}</strong><br /><small>{p.class.name} - {p.teacher.name}</small></span>
                    <small>{formatDate(p.createdAt)}</small>
                  </Link>
                ))}
              </div>
            )}
          </div>
          <div>
            <div className="section-head"><h2>Upcoming Assignments</h2></div>
            {data.upcoming.length === 0 ? (
              <EmptyState icon={CheckCircle2} title="Nothing pending" text="You are all caught up." />
            ) : (
              <div className="list-card">
                {data.upcoming.map((a) => (
                  <Link to={'/assignment/' + a._id} className="activity-item" key={a._id}>
                    <span className="activity-icon act-assignment"><ClipboardList size={18} /></span>
                    <span className="activity-text"><strong>{a.title}</strong><br /><small>{a.class.name} - Due {formatDate(a.dueDate)}</small></span>
                    <StatusBadge status={a.status} />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
