import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
    const { user, logout, isStudent, isInstructor } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar">
            <div className="container">
                <div className="navbar-content">
                    <Link to="/" className="navbar-brand">
                        <span className="text-gradient">LearnHub</span>
                    </Link>

                    <div className="navbar-links">
                        <Link to="/courses" className="nav-link">Courses</Link>

                        {user ? (
                            <>
                                {isStudent && (
                                    <>
                                        <Link to="/my-learning" className="nav-link">My Learning</Link>
                                        <Link to="/dashboard/student" className="nav-link">Dashboard</Link>
                                    </>
                                )}

                                {isInstructor && (
                                    <>
                                        <Link to="/instructor/courses" className="nav-link">My Courses</Link>
                                        <Link to="/dashboard/instructor" className="nav-link">Dashboard</Link>
                                        <Link to="/courses/create" className="btn btn-primary btn-sm">Create Course</Link>
                                    </>
                                )}

                                <div className="navbar-user">
                                    <Link to="/profile" className="nav-link">
                                        {user.avatar ? (
                                            <img src={user.avatar} alt={user.name} className="user-avatar" />
                                        ) : (
                                            <div className="user-avatar-placeholder">
                                                {user.name.charAt(0).toUpperCase()}
                                            </div>
                                        )}
                                        <span>{user.name}</span>
                                    </Link>
                                    <button onClick={handleLogout} className="btn btn-outline btn-sm">Logout</button>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
                                <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
