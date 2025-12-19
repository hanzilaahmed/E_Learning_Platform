import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/layout/Navbar';
import ProtectedRoute from './components/auth/ProtectedRoute';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Profile from './pages/auth/Profile';

// Course Pages
import CourseBrowse from './pages/courses/CourseBrowse';
import CourseCreate from './pages/courses/CourseCreate';
import CourseDetail from './pages/courses/CourseDetail';

// Student Pages
import MyLearning from './pages/student/MyLearning';
import CoursePlayer from './pages/student/CoursePlayer';

// Instructor Pages
import InstructorCourses from './pages/instructor/InstructorCourses';
import CourseEdit from './pages/instructor/CourseEdit';

// Placeholder components for routes (you can expand these)
const Home = () => (
  <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
    <h1 className="text-gradient">Welcome to LearnHub</h1>
    <p className="text-muted" style={{ fontSize: '1.25rem', marginBottom: '2rem' }}>
      Your journey to knowledge starts here
    </p>
    <a href="/courses" className="btn btn-primary btn-lg">Explore Courses</a>
  </div>
);



const StudentDashboard = () => (
  <div className="container" style={{ padding: '2rem 0' }}>
    <h2>Student Dashboard</h2>
    <p className="text-muted">Your learning statistics and progress</p>
  </div>
);

const InstructorDashboard = () => (
  <div className="container" style={{ padding: '2rem 0' }}>
    <h2>Instructor Dashboard</h2>
    <p className="text-muted">Your teaching statistics and analytics</p>
  </div>
);

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="app">
          <Navbar />
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/courses" element={<CourseBrowse />} />
            <Route path="/courses/:courseId" element={<CourseDetail />} />

            {/* Protected Routes */}
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />

            {/* Student Routes */}
            <Route
              path="/my-learning"
              element={
                <ProtectedRoute requiredRole="student">
                  <MyLearning />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/student"
              element={
                <ProtectedRoute requiredRole="student">
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/learning/:courseId"
              element={
                <ProtectedRoute requiredRole="student">
                  <CoursePlayer />
                </ProtectedRoute>
              }
            />

            {/* Instructor Routes */}
            <Route
              path="/instructor/courses"
              element={
                <ProtectedRoute requiredRole="instructor">
                  <InstructorCourses />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/instructor"
              element={
                <ProtectedRoute requiredRole="instructor">
                  <InstructorDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/courses/create"
              element={
                <ProtectedRoute requiredRole="instructor">
                  <CourseCreate />
                </ProtectedRoute>
              }
            />
            <Route
              path="/instructor/courses/:courseId/edit"
              element={
                <ProtectedRoute requiredRole="instructor">
                  <CourseEdit />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
