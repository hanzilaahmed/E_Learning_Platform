import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import './CourseDetail.css';

const CourseDetail = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [curriculum, setCurriculum] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedSections, setExpandedSections] = useState({});
    const [reviews, setReviews] = useState([]);
    const [userReview, setUserReview] = useState({ rating: 5, comment: '' });

    useEffect(() => {
        fetchCourseData();
    }, [courseId]);

    const fetchCourseData = async () => {
        try {
            setLoading(true);
            const [courseRes, curriculumRes, reviewsRes] = await Promise.all([
                api.get(`/courses/${courseId}`),
                api.get(`/courses/${courseId}/curriculum`),
                api.get(`/reviews/course/${courseId}`)
            ]);

            setCourse(courseRes.data.course);
            setCurriculum(curriculumRes.data.curriculum);
            setReviews(reviewsRes.data.reviews || []);
        } catch (err) {
            console.error('Failed to load course:', err);
        } finally {
            setLoading(false);
        }
    };

    const toggleSection = (sectionId) => {
        setExpandedSections(prev => ({
            ...prev,
            [sectionId]: !prev[sectionId]
        }));
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/reviews', {
                course_id: courseId,
                rating: userReview.rating,
                review: userReview.comment
            });
            alert('Review submitted successfully!');
            setUserReview({ rating: 5, comment: '' });
            // Refresh reviews
            const res = await api.get(`/reviews/course/${courseId}`);
            setReviews(res.data.reviews);
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to submit review');
        }
    };

    const handleAddToCart = () => {
        // User requested direct enrollment on Add to Cart for now
        handleEnroll();
    };

    const handleEnroll = async () => {
        try {
            await api.post(`/courses/${courseId}/enroll`);
            alert('Enrolled successfully!');
            navigate('/my-learning');
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to enroll');
        }
    };

    if (loading) return <div className="p-xl text-center">Loading course...</div>;
    if (!course) return <div className="p-xl text-center">Course not found</div>;

    const totalLessons = curriculum.reduce((acc, sec) => acc + sec.lessons.length, 0);

    return (
        <div className="course-detail">
            {/* Hero Section */}
            <div className="course-hero">
                <div className="container" style={{ position: 'relative' }}>
                    <div className="hero-content">
                        <div className="hero-bread">
                            {course.category_name} &gt; {course.level}
                        </div>
                        <h1 className="hero-title">{course.title}</h1>
                        <p className="hero-subtitle">{course.description.substring(0, 150)}...</p>

                        <div className="hero-meta">
                            <span className="rating-badge">{Number(course.average_rating || 0).toFixed(1)} ⭐</span>
                            <span>({course.review_count || 0} ratings)</span>
                            <span>{course.total_enrollments || 0} students</span>
                        </div>

                        <div>
                            Created by <span className="instructor-link">{course.instructor_name}</span>
                        </div>
                    </div>

                    {/* CArd of course (Floating) */}
                    <div className="course-sidebar-wrapper">
                        <div className="course-sidebar">
                            <div className="preview-media" onClick={() => window.open(course.promo_video_url || course.video_url, '_blank')}>
                                <img src={course.thumbnail || 'https://via.placeholder.com/480x270'} alt="Course Preview" />
                                <div className="play-button">▶</div>
                            </div>
                            <div className="sidebar-content">
                                <div className="price-large">
                                    {course.price > 0 ? `$${course.price}` : 'Free'}
                                </div>

                                <button className="btn btn-buy btn-add-cart" onClick={handleAddToCart}>
                                    {/* {course.price > 0 ? 'Enroll Now' : 'Enroll Now'} */}
                                    Enroll Now
                                </button>

                                <p className="guarantee-text">30-Day Money-Back Guarantee</p>

                                <div className="mt-md">
                                    <strong>This course includes:</strong>
                                    <ul className="check-list mt-sm" style={{ display: 'block' }}>
                                        <li>{totalLessons} lessons</li>
                                        <li>Full lifetime access</li>
                                        <li>Access on mobile and TV</li>
                                        <li>Certificate of completion</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="container course-content-wrapper">
                
                {/* Description */}
                <div className="content-section">
                    <h2>Description</h2>
                    <div dangerouslySetInnerHTML={{ __html: course.description.replace(/\n/g, '<br/>') }} />
                </div>

                {/* Curriculum */}
                <div className="content-section">
                    <h2>Course Content</h2>
                    <p className="text-muted mb-md">{curriculum.length} sections • {totalLessons} lectures</p>

                    <div className="curriculum-list">
                        {curriculum.map(section => (
                            <div key={section.id} className="curriculum-item">
                                <div
                                    className="curriculum-header"
                                    onClick={() => toggleSection(section.id)}
                                >
                                    <span>{expandedSections[section.id] ? '▼' : '►'} {section.title}</span>
                                    <span>{section.lessons.length} lectures</span>
                                </div>
                                <div className={`curriculum-body ${expandedSections[section.id] ? 'open' : ''}`}>
                                    {section.lessons.map(lesson => (
                                        <div key={lesson.id} className="lesson-row">
                                            <span>
                                                {lesson.content_type === 'quiz' ? '❓' : '🎥'} {lesson.title}
                                            </span>
                                            {lesson.is_preview && <span className="text-muted">Preview</span>}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Reviews Section */}
                <div className="content-section">
                    <h2>Student Reviews</h2>
                    <div className="reviews-summary mb-lg">
                        <div className="flex-center gap-md">
                            <h1 className="display-review-score">{Number(course.average_rating || 0).toFixed(1)}</h1>
                            <div>
                                <div className="stars text-warning">{'⭐'.repeat(Math.round(Number(course.average_rating || 0)))}</div>
                                <span className="text-muted">Course Rating</span>
                            </div>
                        </div>
                    </div>

                    {/* Add Review Form */}
                    <form className="add-review-form mb-xl" onSubmit={handleReviewSubmit}>
                        <h3>Write a Review</h3>
                        <div className="form-group mb-sm">
                            <label>Rating</label>
                            <select
                                className="input"
                                value={userReview.rating}
                                onChange={(e) => setUserReview({ ...userReview, rating: parseInt(e.target.value) })}
                            >
                                <option value="5">5 Stars - Excellent</option>
                                <option value="4">4 Stars - Very Good</option>
                                <option value="3">3 Stars - Good</option>
                                <option value="2">2 Stars - Fair</option>
                                <option value="1">1 Star - Poor</option>
                            </select>
                        </div>
                        <div className="form-group mb-sm">
                            <label>Your Review</label>
                            <textarea
                                className="input"
                                rows="3"
                                placeholder="Tell us about your experience..."
                                value={userReview.comment}
                                onChange={(e) => setUserReview({ ...userReview, comment: e.target.value })}
                                required
                            ></textarea>
                        </div>
                        <button type="submit" className="btn btn-primary">Submit Review</button>
                    </form>

                    {/* Reviews List */}
                    <div className="reviews-list">
                        {reviews.length === 0 ? (
                            <p className="text-muted">No reviews yet. Be the first to review!</p>
                        ) : (
                            reviews.map(review => (
                                <div key={review.id} className="review-card mb-md p-md bg-tertiary radius-md">
                                    <div className="flex-between mb-sm">
                                        <strong>{review.student_name}</strong>
                                        <span className="text-warning">{'⭐'.repeat(review.rating)}</span>
                                    </div>
                                    <p>{review.review}</p>
                                    <small className="text-muted">{new Date(review.created_at).toLocaleDateString()}</small>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Instructor */}
                <div className="content-section">
                    <h2>Instructor</h2>
                    <h3>{course.instructor_name}</h3>
                    <p className="text-muted">{course.instructor_bio || 'Passionate educator and industry expert.'}</p>
                    <div className="flex gap-sm mt-sm">
                        <img
                            src={course.instructor_avatar || 'https://via.placeholder.com/100'}
                            style={{ width: 100, height: 100, borderRadius: '50%' }}
                        />
                        <div>
                            <p>★ 4.8 Instructor Rating</p>
                            <p>👥 10,000+ Students</p>
                            <p>🎥 5 Courses</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CourseDetail;
