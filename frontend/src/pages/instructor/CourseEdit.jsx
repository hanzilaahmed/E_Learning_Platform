import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import './CourseEdit.css';
import CourseSettings from './CourseSettings';
import CourseCurriculum from './CourseCurriculum';

const CourseEdit = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [sections, setSections] = useState([]);
    const [activeTab, setActiveTab] = useState('curriculum'); // 'curriculum', 'settings'
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCourseDetails();
    }, [courseId]);

    const fetchCourseDetails = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/courses/${courseId}`);
            setCourse(response.data.course);

            // Fetch curriculum
            const curriculumRes = await api.get(`/courses/${courseId}/curriculum`);
            setSections(curriculumRes.data.curriculum);
        } catch (err) {
            console.error('Failed to load course details:', err);
            alert('Failed to load course details');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="container text-center mt-xl">Loading...</div>;
    if (!course) return <div className="container text-center mt-xl">Course not found</div>;

    return (
        <div className="course-edit">
            <div className="container">
                <div className="edit-header">
                    <div>
                        <h1 className="text-gradient">Edit Course: {course.title}</h1>
                        <p className="text-muted">Manage curriculum and content</p>
                    </div>
                    <div className="flex gap-sm">
                        <button className="btn btn-secondary" onClick={() => navigate('/instructor/courses')}>
                            Back to Dashboard
                        </button>
                        <button className="btn btn-primary">
                            Save Changes
                        </button>
                    </div>
                </div>

                <div className="edit-tabs">
                    <button
                        className={`tab-btn ${activeTab === 'curriculum' ? 'active' : ''}`}
                        onClick={() => setActiveTab('curriculum')}
                    >
                        Curriculum
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
                        onClick={() => setActiveTab('settings')}
                    >
                        Settings
                    </button>
                </div>

                {activeTab === 'curriculum' && (
                    <CourseCurriculum
                        courseId={courseId}
                        sections={sections}
                        setSections={setSections}
                    />
                )}

                {activeTab === 'settings' && (
                    <CourseSettings
                        courseId={courseId}
                        initialData={course}
                        onUpdate={(updatedCourse) => setCourse(updatedCourse)}
                    />
                )}
            </div>
        </div>
    );
};

export default CourseEdit;
