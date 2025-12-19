import { useState, useEffect } from 'react';
import api from '../../services/api';

const CourseCurriculum = ({ courseId, sections, setSections }) => {
    // UI States for adding content
    const [isAddingSection, setIsAddingSection] = useState(false);
    const [newSectionTitle, setNewSectionTitle] = useState('');

    // Video Editing State
    const [isEditingVideo, setIsEditingVideo] = useState(false);
    const [currentVideo, setCurrentVideo] = useState({ title: '', video_url: '' });

    // Quiz Builder State
    const [isEditingQuiz, setIsEditingQuiz] = useState(false);
    const [currentQuiz, setCurrentQuiz] = useState(null);
    const [quizForm, setQuizForm] = useState({
        question: '',
        options: { A: '', B: '', C: '', D: '' },
        correct: 'A'
    });

    const handleAddSection = async (e) => {
        e.preventDefault();
        if (!newSectionTitle.trim()) return;

        try {
            const response = await api.post('/sections', {
                course_id: courseId,
                title: newSectionTitle,
                order_index: sections.length
            });

            // Add empty lessons array to the new section
            const newSection = { ...response.data.section, lessons: [] };
            setSections([...sections, newSection]);
            setNewSectionTitle('');
            setIsAddingSection(false);
        } catch (err) {
            alert('Failed to add section');
        }
    };

    const handleEditSection = async (sectionId, currentTitle) => {
        const newTitle = prompt('Edit Section Title:', currentTitle);
        if (!newTitle || newTitle === currentTitle) return;

        try {
            await api.put(`/sections/${sectionId}`, { title: newTitle });
            setSections(sections.map(s => s.id === sectionId ? { ...s, title: newTitle } : s));
        } catch (err) {
            console.error(err);
            alert('Failed to update section title');
        }
    };

    const handleDeleteSection = async (sectionId) => {
        if (!window.confirm('Are you sure you want to delete this section? All lessons in it will be deleted.')) return;

        try {
            await api.delete(`/sections/${sectionId}`);
            setSections(sections.filter(s => s.id !== sectionId));
        } catch (err) {
            console.error(err);
            alert('Failed to delete section');
        }
    };

    const handleAddLesson = async (sectionId, type) => {
        const title = prompt(`Enter ${type} title:`);
        if (!title) return;

        try {
            // Find section to get correct order index
            const section = sections.find(s => s.id === sectionId);
            const orderIndex = section ? section.lessons.length : 0;

            const lessonData = {
                section_id: sectionId,
                title,
                content_type: type === 'quiz' ? 'quiz' : 'video',
                order_index: orderIndex
            };

            const response = await api.post('/lessons', lessonData);
            let newLesson = response.data.lesson;
            newLesson.type = type; // UI helper

            // If it's a quiz, we also need to create the quiz entry linked to this lesson
            if (type === 'quiz') {
                try {
                    const quizRes = await api.post('/quizzes', {
                        lesson_id: newLesson.id,
                        title: newLesson.title,
                        questions: []
                    });
                    newLesson.quiz_id = quizRes.data.quiz.id;
                    // Store quiz details on the lesson object for easy access
                    newLesson = { ...newLesson, ...quizRes.data.quiz, id: newLesson.id };
                } catch (quizErr) {
                    console.error('Failed to create quiz entry:', quizErr);
                    alert('Lesson created, but failed to initialize quiz. Please try deleting and recreating.');
                }
            }

            const updatedSections = sections.map(sec => {
                if (sec.id === sectionId) {
                    return {
                        ...sec,
                        lessons: [...sec.lessons, newLesson]
                    };
                }
                return sec;
            });

            setSections(updatedSections);
        } catch (err) {
            console.error(err);
            const errMsg = err.response?.data?.error || 'Failed to add lesson';
            alert(errMsg);
        }
    };

    const handleDeleteLesson = async (sectionId, lessonId) => {
        if (!window.confirm('Are you sure you want to delete this lesson?')) return;

        try {
            await api.delete(`/lessons/${lessonId}`);
            const updatedSections = sections.map(sec => {
                if (sec.id === sectionId) {
                    return { ...sec, lessons: sec.lessons.filter(l => l.id !== lessonId) };
                }
                return sec;
            });
            setSections(updatedSections);
        } catch (err) {
            console.error(err);
            alert('Failed to delete lesson');
        }
    };

    // Video Logic
    const handleEditVideo = (sectionId, lesson) => {
        setCurrentVideo({
            ...lesson,
            section_id: sectionId,
            video_url: lesson.video_url || ''
        });
        setIsEditingVideo(true);
    };

    const handleSaveVideo = async () => {
        if (!currentVideo.title) return;

        try {
            await api.put(`/lessons/${currentVideo.id}`, {
                title: currentVideo.title,
                video_url: currentVideo.video_url
            });

            const updatedSections = sections.map(sec => {
                if (sec.id === currentVideo.section_id) {
                    return {
                        ...sec,
                        lessons: sec.lessons.map(l => l.id === currentVideo.id ? {
                            ...l,
                            title: currentVideo.title,
                            video_url: currentVideo.video_url
                        } : l)
                    };
                }
                return sec;
            });
            setSections(updatedSections);
            setIsEditingVideo(false);
            alert('Video lesson updated successfully!');
        } catch (err) {
            console.error(err);
            alert('Failed to update lesson');
        }
    };

    // Quiz Logic
    const handleEditQuiz = async (lesson) => {
        if (lesson.quiz_id) {
            try {
                const res = await api.get(`/quizzes/${lesson.quiz_id}`);
                const quizData = res.data.quiz;
                const questions = res.data.questions;

                // Merge lesson info with quiz info
                const fullQuiz = {
                    ...lesson,
                    ...quizData,
                    questions: questions.map(q => ({
                        id: q.id,
                        question: q.question,
                        options: [q.option_a, q.option_b, q.option_c, q.option_d],
                        correct: q.correct_answer
                    }))
                };

                setCurrentQuiz(fullQuiz);
                setIsEditingQuiz(true);
            } catch (err) {
                console.error(err);
                alert('Failed to load quiz details');
            }
        }
    };

    const handleAddQuestion = () => {
        if (!quizForm.question || !quizForm.options.A || !quizForm.options.B) {
            alert('Please fill in the question and at least two options (A and B)');
            return;
        }

        const newQuestion = {
            id: Date.now(),
            question: quizForm.question,
            options: [quizForm.options.A, quizForm.options.B, quizForm.options.C, quizForm.options.D],
            correct: quizForm.correct // 'A', 'B', 'C', 'D'
        };

        const updatedQuiz = {
            ...currentQuiz,
            questions: [...(currentQuiz.questions || []), newQuestion]
        };

        setCurrentQuiz(updatedQuiz);
        // Reset form
        setQuizForm({
            question: '',
            options: { A: '', B: '', C: '', D: '' },
            correct: 'A'
        });
    };

    const handleDeleteQuestion = (idx) => {
        const updatedQuestions = [...currentQuiz.questions];
        updatedQuestions.splice(idx, 1);
        setCurrentQuiz({ ...currentQuiz, questions: updatedQuestions });
    };

    const handleSaveQuiz = async () => {
        if (!currentQuiz || !currentQuiz.quiz_id) return;

        try {
            // Auto-Add draft question logic (same as before)
            let finalQuestions = [...currentQuiz.questions];

            if (quizForm.question.trim() && quizForm.options.A.trim() && quizForm.options.B.trim()) {
                const newQuestion = {
                    id: Date.now(),
                    question: quizForm.question,
                    options: [quizForm.options.A, quizForm.options.B, quizForm.options.C, quizForm.options.D],
                    correct: quizForm.correct
                };
                finalQuestions.push(newQuestion);
                setQuizForm({
                    question: '',
                    options: { A: '', B: '', C: '', D: '' },
                    correct: 'A'
                });
            }

            if (finalQuestions.length === 0) {
                if (!window.confirm('This quiz has no questions. Are you sure you want to save an empty quiz?')) {
                    return;
                }
            }

            const questionsPayload = finalQuestions.map(q => ({
                question: q.question,
                option_a: q.options[0] || '',
                option_b: q.options[1] || '',
                option_c: q.options[2] || '',
                option_d: q.options[3] || '',
                correct_answer: q.correct,
                points: 1
            }));

            await api.put(`/quizzes/${currentQuiz.quiz_id}`, {
                title: currentQuiz.title,
                questions: questionsPayload
            });

            // Update local state
            const updatedQuizLocal = { ...currentQuiz, questions: finalQuestions };

            const updatedSections = sections.map(section => ({
                ...section,
                lessons: section.lessons.map(l => l.id === currentQuiz.id ? updatedQuizLocal : l)
            }));

            setSections(updatedSections);
            setIsEditingQuiz(false);
            alert('Quiz saved successfully!');
        } catch (err) {
            console.error(err);
            alert('Failed to save quiz');
        }
    };

    return (
        <div className="curriculum-builder">
            <div className="flex-between mb-md">
                <h3>Course Content</h3>
                <button
                    className="btn btn-outline btn-sm"
                    onClick={() => setIsAddingSection(true)}
                >
                    + Add Section
                </button>
            </div>

            {isAddingSection && (
                <form onSubmit={handleAddSection} className="card p-md mb-md">
                    <div className="input-group">
                        <label className="input-label">New Section Title</label>
                        <div className="flex gap-sm">
                            <input
                                autoFocus
                                type="text"
                                className="input"
                                value={newSectionTitle}
                                onChange={(e) => setNewSectionTitle(e.target.value)}
                                placeholder="e.g., Getting Started"
                            />
                            <button type="submit" className="btn btn-primary">Add</button>
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => setIsAddingSection(false)}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </form>
            )}

            <div className="sections-list">
                {sections.map(section => (
                    <div key={section.id} className="section-item">
                        <div className="section-header">
                            <div className="flex-center gap-sm">
                                <h4>{section.title}</h4>
                                <button
                                    className="btn-icon text-muted"
                                    onClick={() => handleEditSection(section.id, section.title)}
                                    title="Edit Section Name"
                                >
                                    ✏️
                                </button>
                                <button
                                    className="btn-icon text-red"
                                    onClick={() => handleDeleteSection(section.id)}
                                    title="Delete Section"
                                >
                                    🗑️
                                </button>
                            </div>
                            <div className="flex gap-sm">
                                <button
                                    className="btn btn-sm btn-secondary"
                                    onClick={() => handleAddLesson(section.id, 'video')}
                                >
                                    + Video
                                </button>
                                <button
                                    className="btn btn-sm btn-purple"
                                    onClick={() => handleAddLesson(section.id, 'quiz')}
                                >
                                    + Quiz
                                </button>
                            </div>
                        </div>
                        <div className="section-content">
                            {section.lessons.length === 0 ? (
                                <p className="text-muted text-center p-sm">No lessons in this section</p>
                            ) : (
                                <div className="lesson-list">
                                    {section.lessons.map(lesson => (
                                        <div key={lesson.id} className="lesson-item">
                                            <div className="flex-center">
                                                <span className="lesson-icon">
                                                    {lesson.content_type === 'quiz' ? '❓' : '🎥'}
                                                </span>
                                                <span>{lesson.title}</span>
                                            </div>
                                            <div className="flex gap-sm">
                                                <button
                                                    className="btn btn-sm btn-secondary"
                                                    onClick={
                                                        lesson.content_type === 'quiz'
                                                            ? () => handleEditQuiz(lesson)
                                                            : () => handleEditVideo(section.id, lesson)
                                                    }
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    className="btn btn-sm btn-danger"
                                                    onClick={() => handleDeleteLesson(section.id, lesson.id)}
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
                ))}
            </div>

            {/* Video Edit Modal Overlay */}
            {isEditingVideo && currentVideo && (
                <div className="modal-overlay">
                    <div className="modal-content card-glass" style={{ maxWidth: '500px' }}>
                        <div className="flex-between mb-md">
                            <h3>Edit Video Lesson</h3>
                            <button className="btn btn-sm btn-secondary" onClick={() => setIsEditingVideo(false)}>
                                Close
                            </button>
                        </div>
                        <div className="input-group">
                            <label className="input-label">Lesson Title</label>
                            <input
                                className="input"
                                value={currentVideo.title}
                                onChange={(e) => setCurrentVideo({ ...currentVideo, title: e.target.value })}
                                placeholder="e.g. Introduction to React"
                            />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Video URL (YouTube/Vimeo)</label>
                            <input
                                className="input"
                                value={currentVideo.video_url}
                                onChange={(e) => setCurrentVideo({ ...currentVideo, video_url: e.target.value })}
                                placeholder="https://www.youtube.com/watch?v=..."
                            />
                            <small className="text-muted">Paste the full URL of your video lesson</small>
                        </div>
                        <div className="flex justify-end gap-sm mt-md">
                            <button className="btn btn-secondary" onClick={() => setIsEditingVideo(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleSaveVideo}>Save Changes</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Quiz Builder Modal Overlay */}
            {isEditingQuiz && currentQuiz && (
                <div className="modal-overlay">
                    <div className="modal-content card-glass">
                        <div className="flex-between mb-md">
                            <h3>Quiz: {currentQuiz.title}</h3>
                            <button className="btn btn-sm btn-secondary" onClick={() => setIsEditingQuiz(false)}>
                                Close
                            </button>
                        </div>

                        <div className="quiz-questions">
                            {currentQuiz.questions && currentQuiz.questions.map((q, idx) => (
                                <div key={idx} className="question-item">
                                    <div className="flex-between">
                                        <strong>Q{idx + 1}: {q.question}</strong>
                                        <button
                                            className="btn-sm btn-secondary text-red"
                                            onClick={() => handleDeleteQuestion(idx)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                    <div className="option-list">
                                        {q.options.map((opt, i) => {
                                            const optLetter = ['A', 'B', 'C', 'D'][i];
                                            return (
                                                <div key={i} className="option-item">
                                                    <div className={`circle-badge ${optLetter === q.correct ? 'bg-green' : 'bg-gray'}`}>
                                                        {optLetter}
                                                    </div>
                                                    <span>{opt}</span>
                                                    {optLetter === q.correct && <span className="correct-badge">✓ Correct</span>}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="add-question-form mt-md p-md bg-secondary rounded">
                            <h4>Add New Question</h4>
                            <div className="input-group">
                                <label className="input-label">Question Text</label>
                                <input
                                    className="input"
                                    placeholder="e.g. What is React?"
                                    value={quizForm.question}
                                    onChange={e => setQuizForm({ ...quizForm, question: e.target.value })}
                                />
                            </div>
                            <div className="grid-2 gap-sm">
                                {['A', 'B', 'C', 'D'].map(opt => (
                                    <input
                                        key={opt}
                                        className="input"
                                        placeholder={`Option ${opt}`}
                                        value={quizForm.options[opt]}
                                        onChange={e => setQuizForm({
                                            ...quizForm,
                                            options: { ...quizForm.options, [opt]: e.target.value }
                                        })}
                                    />
                                ))}
                            </div>
                            <div className="input-group mt-sm">
                                <label className="input-label">Correct Answer</label>
                                <select
                                    className="input"
                                    value={quizForm.correct}
                                    onChange={e => setQuizForm({ ...quizForm, correct: e.target.value })}
                                >
                                    <option value="A">Option A</option>
                                    <option value="B">Option B</option>
                                    <option value="C">Option C</option>
                                    <option value="D">Option D</option>
                                </select>
                            </div>
                            <button className="btn btn-primary mt-sm w-100" onClick={handleAddQuestion}>Add Question</button>
                            <button className="btn btn-success mt-sm w-100" onClick={handleSaveQuiz}>Save Quiz</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CourseCurriculum;
