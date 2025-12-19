import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import './MyLearning.css';

const MyLearning = () => {
    const navigate = useNavigate();
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('all');

    useEffect(() => {
        fetchMyCourses();
    }, []);

    const fetchMyCourses = async () => {
        try {
            setLoading(true);
            const response = await api.get('/courses/student/my-courses');
            setCourses(response.data.courses);
        } catch (err) {
            console.error('Failed to load courses:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCourseClick = (courseId) => {
        // Navigate to Course Player
        navigate(`/learning/${courseId}`);
    };

    const handleDownloadCertificate = async (e, courseId, courseTitle) => {
        e.stopPropagation(); // Prevent navigating to course
        try {
            const response = await api.get(`/certificates/course/${courseId}`, {
                responseType: 'blob' // Important for file download
            });

            // Create blob link to download
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `Certificate-${courseTitle.replace(/\s+/g, '-')}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
        } catch (err) {
            console.error('Failed to download certificate:', err);
            alert('Failed to download certificate. Please try again.');
        }
    };

    if (loading) {
        return (
            <div className="my-learning">
                <div className="container">
                    <div className="loading-state pulse">Loading your courses...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="my-learning">
            <div className="container">
                <div className="learning-header">
                    <h1 className="text-gradient">My Learning</h1>
                    <div className="learning-tabs">
                        <button
                            className={`learning-tab ${activeTab === 'all' ? 'active' : ''}`}
                            onClick={() => setActiveTab('all')}
                        >
                            All Courses
                        </button>
                        <button
                            className={`learning-tab ${activeTab === 'wishlist' ? 'active' : ''}`}
                            onClick={() => setActiveTab('wishlist')}
                        >
                            Wishlist
                        </button>
                        <button
                            className={`learning-tab ${activeTab === 'archived' ? 'active' : ''}`}
                            onClick={() => setActiveTab('archived')}
                        >
                            Archived
                        </button>
                    </div>
                </div>

                {courses.length === 0 ? (
                    <div className="empty-state card-glass">
                        <h3>You haven't enrolled in any courses yet.</h3>
                        <p className="text-muted">Explore our catalog and start learning today!</p>
                        <button className="btn btn-primary mt-md" onClick={() => navigate('/courses')}>
                            Browse Courses
                        </button>
                    </div>
                ) : (
                    <div className="course-grid">
                        {courses.map(course => (
                            <div
                                key={course.id}
                                className="learning-card"
                                onClick={() => handleCourseClick(course.course_id || course.id)}
                            >
                                <div className="learning-card-img">
                                    <img
                                        src={course.thumbnail || 'https://via.placeholder.com/400x200'}
                                        alt={course.title}
                                    />
                                </div>
                                <div className="learning-card-body">
                                    <h3 className="learning-card-title">{course.title}</h3>
                                    <p className="learning-card-author">{course.instructor_name}</p>

                                    <div className="progress-container">
                                        <div className="progress-bar-bg">
                                            <div
                                                className="progress-bar-fill"
                                                style={{ width: `${course.progress || 0}%` }}
                                            />
                                        </div>
                                        <div className="progress-text">
                                            {course.progress || 0}% Complete
                                        </div>
                                    </div>

                                    {course.progress === 100 && (
                                        <button
                                            className="btn-certificate"
                                            onClick={(e) => handleDownloadCertificate(e, course.id, course.title)}
                                            title="Download Certificate"
                                        >
                                            <span role="img" aria-label="certificate">🎓</span> Certificate
                                        </button>
                                    )}

                                    {/* <button className="btn-start">
                                        {course.progress > 0 ? 'Continue Learning' : 'Start Course'}
                                    </button> */}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyLearning;
