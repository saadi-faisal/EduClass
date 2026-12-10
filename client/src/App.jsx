import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import DashboardLayout from './components/DashboardLayout.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Classes from './pages/Classes.jsx';
import CreateClass from './pages/CreateClass.jsx';
import Classroom from './pages/Classroom.jsx';
import Assignments from './pages/Assignments.jsx';


import AssignmentDetails from './pages/AssignmentDetails.jsx';
import Submissions from './pages/Submissions.jsx';
import Grades from './pages/Grades.jsx';
import Profile from './pages/Profile.jsx';

export default function App() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Private pages: user must be logged in */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/classes" element={<Classes />} />
          <Route path="/class/:id" element={<Classroom />} />
          <Route path="/assignments" element={<Assignments />} />
          <Route path="/assignment/:id" element={<AssignmentDetails />} />
          <Route path="/submissions" element={<Submissions />} />
          <Route path="/profile" element={<Profile />} />

          {/* Teacher only */}
          <Route element={<ProtectedRoute role="teacher" />}>
            <Route path="/create-class" element={<CreateClass />} />
          </Route>

          {/* Student only */}
          <Route element={<ProtectedRoute role="student" />}>
            <Route path="/grades" element={<Grades />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
