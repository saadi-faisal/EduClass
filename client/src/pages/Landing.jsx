import { Link } from 'react-router-dom';
import { BookOpen, Megaphone, ClipboardList, MessageSquare, Upload, Award, GraduationCap, CheckCircle2, Users } from 'lucide-react';
import Navbar from '../components/Navbar.jsx';

const features = [
  { icon: BookOpen, title: 'Online Classes', text: 'Create a class, share its code and let students join in seconds.' },
  { icon: Megaphone, title: 'Announcements', text: 'Post updates, notes and reminders for the whole class.' },
  { icon: ClipboardList, title: 'Assignments', text: 'Set tasks with due dates and total marks.' },
  { icon: MessageSquare, title: 'Comments', text: 'Ask questions and discuss under every post.' },
  { icon: Upload, title: 'Submissions', text: 'Students send answers or files from any device.' },
  { icon: Award, title: 'Grades', text: 'Marks, percentages and feedback in one place.' },
];

const steps = [
  { title: 'Create or Join a Class', text: 'Teachers create a class and get a code like EDU-8F92. Students enter the code to join.' },
  { title: 'Share and Learn', text: 'Teachers publish announcements and assignments. Everyone can comment and ask questions.' },
  { title: 'Submit and Track Progress', text: 'Students submit their work, teachers give marks, and grades appear instantly.' },
];

export default function Landing() {
  return (
    <div className="landing">
      <Navbar />

      {/* Hero */}
      <section className="hero" id="home">
        <div className="container hero-inner">
          <div className="hero-text">
            <h1>Learn. Teach. Connect.</h1>
            <p>A simple online classroom management system for teachers and students.</p>
            <div className="hero-buttons">
              <Link to="/register" className="btn btn-accent btn-lg">Get Started</Link>
              <a href="#features" className="btn btn-glass btn-lg">Explore Features</a>
            </div>
            <div className="hero-points">
              <span><CheckCircle2 size={18} /> Free to use</span>
              <span><CheckCircle2 size={18} /> Teacher and student roles</span>
            </div>
          </div>

          {/* Classroom-style visual built with plain CSS */}
          <div className="hero-visual" aria-hidden="true">
            <div className="mock mock-class">
              <div className="mock-banner"><span>Web Development</span><small>EDU-8F92</small></div>
              <div className="mock-row"><Users size={16} /> 24 students</div>
            </div>
            <div className="mock mock-assign">
              <div className="mock-icon orange"><ClipboardList size={20} /></div>
              <div><strong>JavaScript To-Do App</strong><small>Due Friday, 25 marks</small></div>
            </div>
            <div className="mock mock-grade">
              <div className="mock-icon green"><Award size={20} /></div>
              <div><strong>16 / 20</strong><small>80% - Graded</small></div>
            </div>
            <div className="mock mock-post">
              <div className="mock-avatar">A</div>
              <div><strong>New announcement</strong><small>Lab 2 slides are ready</small></div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section" id="features">
        <div className="container">
          <h2 className="section-title">Everything a classroom needs</h2>
          <p className="section-sub">Six simple tools that keep teachers and students on the same page.</p>
          <div className="features-grid">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div className="feature-card" key={f.title}>
                  <div className={'feature-icon fc-' + i}><Icon size={26} /></div>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section section-alt">
        <div className="container">
          <h2 className="section-title">How it works</h2>
          <div className="steps">
            {steps.map((s, i) => (
              <div className="step" key={s.title}>
                <div className="step-number">{i + 1}</div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section className="section" id="about">
        <div className="container about-box">
          <div>
            <h2 className="section-title left">About EduClass</h2>
            <p>EduClass helps teachers and students manage classroom activities in one place. Instead of sharing notes in chat groups and collecting work by email, everything lives inside the class: announcements, discussions, assignments, submissions and grades.</p>
            <Link to="/register" className="btn btn-primary">Create your free account</Link>
          </div>
          <div className="about-card">
            <GraduationCap size={54} />
            <h3>Built for university and college classes</h3>
            <p>Simple enough to learn in minutes, complete enough to run a whole semester.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container footer-grid">
          <div>
            <div className="logo light"><GraduationCap size={26} /> EduClass</div>
            <p>Learn. Teach. Connect.</p>
          </div>
          <div>
            <h4>Quick Links</h4>
            <a href="#home">Home</a>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </div>
          <div>
            <h4>Features</h4>
            <a href="#features">Classes</a>
            <a href="#features">Assignments</a>
            <a href="#features">Grades</a>
          </div>
          <div>
            <h4>Contact</h4>
            <p>support@educlass.com</p>
          </div>
        </div>
        <div className="footer-bottom">&copy; {new Date().getFullYear()} EduClass. All rights reserved.</div>
      </footer>
    </div>
  );
}
