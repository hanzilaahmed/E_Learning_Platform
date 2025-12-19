import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import './CourseBrowse.css';

const CourseBrowse = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        search: '',
        category: '',
        level: '',
        sort: 'newest'
    });

    useEffect(() => {
        fetchCourses();
    }, [filters]);

    const fetchCourses = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (filters.search) params.append('search', filters.search);
            if (filters.category) params.append('category', filters.category);
            if (filters.level) params.append('level', filters.level);
            params.append('sort', filters.sort);

            const response = await api.get(`/courses?${params.toString()}`);
            setCourses(response.data.courses);
        } catch (error) {
            console.error('Error fetching courses:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (key, value) => {
        setFilters({ ...filters, [key]: value });
    };

    return (
        <div className="course-browse">
            <div className="container">
                <div className="browse-header">
                    <h1 className="text-gradient">Explore Courses</h1>
                    <p className="text-muted">Discover your next learning adventure</p>
                </div>

                <div className="browse-controls">
                    <input
                        type="text"
                        className="input search-input"
                        placeholder="Search courses..."
                        value={filters.search}
                        onChange={(e) => handleFilterChange('search', e.target.value)}
                    />

                    <select
                        className="input"
                        value={filters.level}
                        onChange={(e) => handleFilterChange('level', e.target.value)}
                    >
                        <option value="">All Levels</option>
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                    </select>

                    <select
                        className="input"
                        value={filters.sort}
                        onChange={(e) => handleFilterChange('sort', e.target.value)}
                    >
                        <option value="newest">Newest</option>
                        <option value="popular">Most Popular</option>
                        <option value="rating">Highest Rated</option>
                        <option value="price_low">Price: Low to High</option>
                        <option value="price_high">Price: High to Low</option>
                    </select>
                </div>

                {loading ? (
                    <div className="loading-state">
                        <div className="pulse">Loading courses...</div>
                    </div>
                ) : courses.length === 0 ? (
                    <div className="empty-state">
                        <p>No courses found. Try adjusting your filters.</p>
                    </div>
                ) : (
                    <div className="courses-grid grid grid-3">
                        {courses.map((course) => (
                            <CourseCard key={course.id} course={course} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const CourseCard = ({ course }) => {
    return (
        <Link to={`/courses/${course.id}`} className="course-card card">
            {course.thumbnail && (
                <div className="course-thumbnail">
                    <img src={course.thumbnail} alt={course.title} />
                </div>
            )}

            <div className="course-content">
                <div className="course-badges">
                    <span className="badge badge-outline">{course.level || 'Beginner'}</span>
                    {course.price === 0 || course.price === '0.00' ? (
                        <span className="badge badge-success">Free</span>
                    ) : (
                        <span className="badge badge-primary">${course.price}</span>
                    )}
                </div>

                <h3>{course.title}</h3>
                <p className="text-muted course-description">
                    {course.description?.substring(0, 100)}...
                </p>

                <div className="course-meta">
                    <div className="course-instructor">
                        <span>👤</span>
                        <span>{course.instructor_name}</span>
                    </div>

                    <div className="course-stats">
                        {course.average_rating > 0 && (
                            <div className="rating">
                                <span>⭐</span>
                                <span>{parseFloat(course.average_rating).toFixed(1)}</span>
                            </div>
                        )}
                        {course.enrollment_count > 0 && (
                            <div className="enrollments">
                                <span>👥</span>
                                <span>{course.enrollment_count}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Link>
    );
};

export default CourseBrowse;
