import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import './InstructorCourses.css';

const InstructorCourses = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchMyCourses();
    }, []);

    const fetchMyCourses = async () => {
        try {
            setLoading(true);
            const response = await api.get('/courses/instructor/my-teaching');
            setCourses(response.data.courses);
        } catch (err) {
            setError('Failed to load courses');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (courseId, courseTitle) => {
        if (!window.confirm(`Are you sure you want to delete "${courseTitle}"?`)) {
            return;
        }

        try {
            await api.delete(`/courses/${courseId}`);
            alert('Course deleted successfully');
            fetchMyCourses(); // Refresh list
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to delete course');
        }
    };

    const handleStatusChange = async (courseId, newStatus) => {
        try {
            await api.put(`/courses/${courseId}`, { status: newStatus });
            alert(`Course ${newStatus} successfully`);
            fetchMyCourses(); // Refresh list
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to update course status');
        }
    };

    if (loading) {
        return (
            <div className="instructor-courses">
                <div className="container">
                    <div className="loading-state pulse">Loading your courses...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="instructor-courses">
            <div className="container">
                <div className="courses-header">
                    <div>
                        <h1 className="text-gradient">My Courses</h1>
                        <p className="text-muted">Manage your courses and track student engagement</p>
                    </div>
                    <Link to="/courses/create" className="btn btn-primary">
                        ➕ Create New Course
                    </Link>
                </div>

                {error && <div className="error-message">{error}</div>}

                {courses.length === 0 ? (
                    <div className="empty-state card-glass">
                        <h3>No courses yet</h3>
                        <p className="text-muted">Create your first course to start teaching!</p>
                        <Link to="/courses/create" className="btn btn-primary">
                            Create Your First Course
                        </Link>
                    </div>
                ) : (
                    <div className="courses-list">
                        {courses.map((course) => (
                            <div key={course.id} className="course-item card">
                                <div className="course-item-content">
                                    {course.thumbnail && (
                                        <div className="course-item-thumbnail">
                                            <img
                                                src={course.thumbnail}
                                                alt={course.title}
                                                onError={(e) => {
                                                    e.target.src = 'https://via.placeholder.com/400x200.png?text=No+Image';
                                                }}
                                            />
                                        </div>
                                    )}

                                    <div className="course-item-details">
                                        <div className="course-item-header">
                                            <h3>{course.title}</h3>
                                            <span className={`badge ${course.status === 'published' ? 'badge-success' :
                                                course.status === 'draft' ? 'badge-outline' :
                                                    'badge-primary'
                                                }`}>
                                                {course.status}
                                            </span>
                                        </div>

                                        <p className="text-muted course-item-description">
                                            {course.description?.substring(0, 150)}...
                                        </p>

                                        <div className="course-item-stats">
                                            <div className="stat">
                                                <span>👥</span>
                                                <span>{course.enrollment_count || 0} students</span>
                                            </div>
                                            <div className="stat">
                                                <span>⭐</span>
                                                <span>{course.average_rating ? parseFloat(course.average_rating).toFixed(1) : 'No ratings'}</span>
                                            </div>
                                            <div className="stat">
                                                <span>💰</span>
                                                <span>{course.price > 0 ? `$${course.price}` : 'Free'}</span>
                                            </div>
                                            <div className="stat">
                                                <span>📚</span>
                                                <span>{course.total_lessons || 0} lessons</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="course-item-actions">
                                    {course.status === 'draft' && (
                                        <button
                                            className="btn btn-primary btn-sm"
                                            onClick={() => handleStatusChange(course.id, 'published')}
                                        >
                                            Publish
                                        </button>
                                    )}
                                    {course.status === 'published' && (
                                        <button
                                            className="btn btn-secondary btn-sm"
                                            onClick={() => handleStatusChange(course.id, 'draft')}
                                        >
                                            Unpublish
                                        </button>
                                    )}
                                    <Link
                                        to={`/instructor/courses/${course.id}/edit`}
                                        className="btn btn-outline btn-sm"
                                    >
                                        Edit
                                    </Link>
                                    <button
                                        className="btn btn-secondary btn-sm"
                                        onClick={() => handleDelete(course.id, course.title)}
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default InstructorCourses;
