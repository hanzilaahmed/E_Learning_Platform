import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import './CoursePlayer.css';

const CoursePlayer = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const [curriculum, setCurriculum] = useState([]);
    const [activeLesson, setActiveLesson] = useState(null);
    const [loading, setLoading] = useState(true);
    const [expandedSections, setExpandedSections] = useState({});

    // Helper to extract YouTube ID and format as Embed URL
    const getYouTubeEmbedUrl = (url) => {
        if (!url) return '';
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11)
            ? `https://www.youtube.com/embed/${match[2]}`
            : url;
    };

    const isActiveYouTube = activeLesson?.video_url && (activeLesson.video_url.includes('youtube') || activeLesson.video_url.includes('youtu.be'));

    // Quiz State
    // Quiz State
    const [quizAnswers, setQuizAnswers] = useState({});
    const [quizResult, setQuizResult] = useState(null);
    const [corrections, setCorrections] = useState({});

    useEffect(() => {
        fetchCourseContent();
    }, [courseId]);

    const fetchCourseContent = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/courses/${courseId}/curriculum`);
            const sections = response.data.curriculum;
            setCurriculum(sections);

            // Auto-select first lesson if none selected
            if (sections.length > 0 && sections[0].lessons.length > 0) {
                setActiveLesson(sections[0].lessons[0]);
                // Expand first section
                setExpandedSections({ [sections[0].id]: true });
            }
        } catch (err) {
            console.error('Failed to load course content:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleLessonSelect = (lesson) => {
        setActiveLesson(lesson);
        setQuizResult(null);
        setQuizAnswers({});
    };

    const toggleSection = (sectionId) => {
        setExpandedSections(prev => ({
            ...prev,
            [sectionId]: !prev[sectionId]
        }));
    };

    const handleCompleteLesson = async () => {
        if (!activeLesson) return;
        try {
            await api.post(`/lessons/${activeLesson.id}/complete`);
            // Update UI to show checked (in a real app we'd update state or refetch)
            alert('Lesson marked as complete!');

            // Auto-advance logic could go here
        } catch (err) {
            console.error(err);
        }
    };

    // Quiz Handlers
    const handleQuizOptionSelect = (questionId, option) => {
        setQuizAnswers(prev => ({
            ...prev,
            [questionId]: option
        }));
    };

    const [quizAttemptId, setQuizAttemptId] = useState(null);
    const [activeQuizQuestions, setActiveQuizQuestions] = useState([]);

    // Load Quiz and Start Attempt
    useEffect(() => {
        const loadQuiz = async () => {
            if (activeLesson && activeLesson.content_type === 'quiz' && activeLesson.quiz_id) {
                try {
                    // 1. Fetch Questions
                    const res = await api.get(`/quizzes/${activeLesson.quiz_id}`);
                    setActiveQuizQuestions(res.data.questions);

                    // 2. Start Attempt (to track time/score)
                    const attemptRes = await api.post(`/quizzes/${activeLesson.quiz_id}/attempt`);
                    setQuizAttemptId(attemptRes.data.attempt.id);
                    setQuizAnswers({});
                    setQuizResult(null);
                } catch (err) {
                    console.error('Failed to load quiz or start attempt:', err);
                }
            }
        };
        loadQuiz();
    }, [activeLesson]);

    const handleSubmitQuiz = async () => {
        if (!activeLesson.quiz_id || !quizAttemptId) return;
        try {
            const res = await api.post(`/quizzes/${activeLesson.quiz_id}/submit`, {
                attempt_id: quizAttemptId,
                answers: quizAnswers
            });

            setQuizResult(res.data);
            setCorrections(res.data.corrections || {});
        } catch (err) {
            console.error(err);
            alert('Failed to submit quiz');
        }
    };

    // Helper to determine option class
    const getOptionClass = (qId, optKey) => {
        const letter = optKey.split('_')[1].toUpperCase();
        const isSelected = quizAnswers[qId] === letter;

        if (quizResult && corrections[qId]) {
            if (corrections[qId] === letter) return 'quiz-option correct';
            if (isSelected && corrections[qId] !== letter) return 'quiz-option incorrect';
        }

        return isSelected ? 'selected' : '';
    };

    if (loading) return <div className="p-xl text-center">Loading course player...</div>;

    return (
        <div className="course-player">
            {/* Sidebar */}
            <div className="player-sidebar">
                <div className="sidebar-header">
                    Course Content
                </div>
                {curriculum.map(section => (
                    <div key={section.id} className="player-section-item">
                        <div
                            className="player-section-header"
                            onClick={() => toggleSection(section.id)}
                        >
                            <span>{section.title}</span>
                            <span>{expandedSections[section.id] ? '▼' : '►'}</span>
                        </div>
                        <div className={`player-lesson-list ${expandedSections[section.id] ? 'open' : ''}`}>
                            {section.lessons.map(lesson => (
                                <div
                                    key={lesson.id}
                                    className={`player-lesson-item ${activeLesson?.id === lesson.id ? 'active' : ''}`}
                                    onClick={() => handleLessonSelect(lesson)}
                                >
                                    <span className="lesson-checkbox"></span>
                                    <span>{lesson.content_type === 'quiz' ? '❓' : '🎥'} {lesson.title}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Main Content */}
            <div className="player-content">
                {activeLesson ? (
                    <>
                        {activeLesson.content_type === 'quiz' ? (
                            <div className="quiz-container">
                                <div className="flex-between mb-lg">
                                    <h1>Quiz: {activeLesson.title}</h1>
                                    <button className="btn btn-primary" onClick={handleCompleteLesson}>
                                        Mark as Complete
                                    </button>
                                </div>

                                {quizResult && (
                                    <div className={`quiz-result-card ${quizResult.passed ? 'passed' : 'failed'}`}>
                                        <h2>{quizResult.passed ? '🎉 You Passed!' : '❌ Try Again'}</h2>
                                        <div className="flex-between mt-sm">
                                            <span>Score: {quizResult.score} / {quizResult.totalPoints}</span>
                                            <span>{Math.round(quizResult.percentage)}%</span>
                                        </div>
                                    </div>
                                )}

                                {(!activeLesson.quiz_id) ? (
                                    <div className="text-center p-xl">
                                        <h3>Quiz Not Configured</h3>
                                        <p className="text-muted">This lesson is marked as a quiz but has no content configured.</p>
                                    </div>
                                ) : activeQuizQuestions.length === 0 ? (
                                    <div className="text-center p-xl">
                                        <p className="text-muted">Loading questions or no questions added yet...</p>
                                    </div>
                                ) : (
                                    activeQuizQuestions.map((q, idx) => (
                                        <div key={q.id} className="quiz-question-card">
                                            <h4>{idx + 1}. {q.question}</h4>
                                            <div className="mt-md">
                                                {['option_a', 'option_b', 'option_c', 'option_d'].map(optKey => (
                                                    q[optKey] && (
                                                        <label
                                                            key={optKey}
                                                            className={`quiz-option ${getOptionClass(q.id, optKey)}`}
                                                        >
                                                            <input
                                                                type="radio"
                                                                name={`q-${q.id}`}
                                                                className="hidden"
                                                                disabled={!!quizResult}
                                                                onChange={() => handleQuizOptionSelect(q.id, optKey.split('_')[1].toUpperCase())}
                                                            />
                                                            {q[optKey]}
                                                        </label>
                                                    )
                                                ))}
                                            </div>
                                        </div>
                                    ))
                                )}

                                {!quizResult && (
                                    <button className="btn btn-primary btn-lg w-100" onClick={handleSubmitQuiz}>
                                        Submit Quiz
                                    </button>
                                )}
                            </div>
                        ) : (
                            // Video Player
                            <>
                                <div className="video-container">
                                    {/* Handle YouTube vs direct URL */}
                                    {isActiveYouTube ? (
                                        <iframe
                                            width="100%"
                                            height="100%"
                                            src={getYouTubeEmbedUrl(activeLesson.video_url)}
                                            title={activeLesson.title}
                                            frameBorder="0"
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                            allowFullScreen
                                        ></iframe>
                                    ) : (
                                        <video controls width="100%" height="100%" src={activeLesson.video_url}>
                                            Your browser does not support the video tag.
                                        </video>
                                    )}
                                </div>
                                <div className="lesson-info">
                                    <div className="flex-between">
                                        <h2>{activeLesson.title}</h2>
                                        <button className="btn btn-primary" onClick={handleCompleteLesson}>
                                            Mark as Complete
                                        </button>
                                    </div>
                                    <p className="mt-md text-muted">{activeLesson.text_content}</p>
                                </div>
                            </>
                        )}
                    </>
                ) : (
                    <div className="flex-center h-100 text-muted">
                        Select a lesson to start learning
                    </div>
                )}
            </div>
        </div>
    );
};

export default CoursePlayer;
