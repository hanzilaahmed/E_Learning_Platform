import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import './CourseCreate.css';

const CourseCreate = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category_id: '',
        level: 'beginner',
        price: '0',
        thumbnail: ''
    });

    const categories = [
        { id: 1, name: 'Web Development' },
        { id: 2, name: 'Data Science' },
        { id: 3, name: 'Mobile Development' },
        { id: 4, name: 'Design' },
        { id: 5, name: 'Business' },
        { id: 6, name: 'Photography' }
    ];

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validate file type
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            setError('Please upload a valid image file (JPEG, PNG, GIF, or WebP)');
            return;
        }

        // Validate file size (5MB max)
        if (file.size > 5 * 1024 * 1024) {
            setError('Image size must be less than 5MB');
            return;
        }

        setUploading(true);
        setError('');

        try {
            const formDataUpload = new FormData();
            formDataUpload.append('thumbnail', file);

            const response = await api.post('/upload/thumbnail', formDataUpload, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            // Update thumbnail URL with the uploaded file URL
            const baseUrl = api.defaults.baseURL.replace('/api', '');
            const fullUrl = `${baseUrl}${response.data.url}`;

            setFormData({
                ...formData,
                thumbnail: fullUrl
            });

            console.log('Image uploaded successfully:', fullUrl);
        } catch (err) {
            console.error('Upload error:', err);
            setError(err.response?.data?.error || 'Failed to upload image');
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        console.log('Submitting course data:', formData);

        // Validate thumbnail - reject base64 images
        if (formData.thumbnail && formData.thumbnail.startsWith('data:')) {
            setError('Please use an image URL instead of uploading a file. Example: https://via.placeholder.com/400x200');
            setLoading(false);
            return;
        }

        // Validate thumbnail URL is a direct image link
        if (formData.thumbnail && formData.thumbnail.trim()) {
            const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
            const hasImageExtension = imageExtensions.some(ext =>
                formData.thumbnail.toLowerCase().includes(ext)
            );

            if (!hasImageExtension) {
                setError('Please use a direct image URL (ending with .jpg, .png, .webp, etc.). Example: https://via.placeholder.com/400x200.png');
                setLoading(false);
                return;
            }
        }

        try {
            const courseData = {
                ...formData,
                category_id: formData.category_id ? parseInt(formData.category_id) : null,
                price: parseFloat(formData.price),
                // Support longer URLs for cloud storage (up to 500 characters)
                thumbnail: (formData.thumbnail && formData.thumbnail.length <= 500) ? formData.thumbnail.trim() : null
            };

            console.log('Sending to API:', courseData);

            const response = await api.post('/courses', courseData);

            console.log('Course created successfully:', response.data);
            alert(`Course "${response.data.course.title}" created successfully!`);
            navigate('/instructor/courses');
        } catch (err) {
            console.error('Course creation error:', err);
            console.error('Error response:', err.response);
            const errorMsg = err.response?.data?.error || err.message || 'Failed to create course';
            setError(errorMsg);
            alert('Error: ' + errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="course-create">
            <div className="container">
                <div className="create-header">
                    <h1 className="text-gradient">Create New Course</h1>
                    <p className="text-muted">Share your knowledge with students worldwide</p>
                </div>

                <div className="create-form-container card-glass">
                    {error && <div className="error-message">{error}</div>}

                    <form onSubmit={handleSubmit} className="create-form">
                        <div className="input-group">
                            <label className="input-label">Course Title *</label>
                            <input
                                type="text"
                                name="title"
                                className="input"
                                placeholder="e.g., Complete React Developer Course"
                                value={formData.title}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="input-group">
                            <label className="input-label">Description *</label>
                            <textarea
                                name="description"
                                className="input"
                                placeholder="Describe what students will learn in this course..."
                                value={formData.description}
                                onChange={handleChange}
                                rows="5"
                                required
                            />
                        </div>

                        <div className="form-row">
                            <div className="input-group">
                                <label className="input-label">Category</label>
                                <select
                                    name="category_id"
                                    className="input"
                                    value={formData.category_id}
                                    onChange={handleChange}
                                >
                                    <option value="">Select a category</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="input-group">
                                <label className="input-label">Level *</label>
                                <select
                                    name="level"
                                    className="input"
                                    value={formData.level}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="beginner">Beginner</option>
                                    <option value="intermediate">Intermediate</option>
                                    <option value="advanced">Advanced</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="input-group">
                                <label className="input-label">Price (USD) *</label>
                                <input
                                    type="number"
                                    name="price"
                                    className="input"
                                    placeholder="0.00"
                                    value={formData.price}
                                    onChange={handleChange}
                                    min="0"
                                    step="0.01"
                                    required
                                />
                                <small className="text-muted">Set to 0 for free course</small>
                            </div>

                            <div className="input-group">
                                <label className="input-label">Thumbnail Image</label>

                                {/* File Upload Button */}
                                <div style={{ marginBottom: '15px' }}>
                                    <input
                                        type="file"
                                        id="thumbnail-upload"
                                        accept="image/*"
                                        onChange={handleImageUpload}
                                        style={{ display: 'none' }}
                                    />
                                    <label
                                        htmlFor="thumbnail-upload"
                                        className="btn btn-outline"
                                        style={{
                                            cursor: uploading ? 'not-allowed' : 'pointer',
                                            opacity: uploading ? 0.6 : 1,
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '8px'
                                        }}
                                    >
                                        {uploading ? (
                                            <>
                                                <span className="pulse">⏳</span> Uploading...
                                            </>
                                        ) : (
                                            <>
                                                📁 Upload Image from PC
                                            </>
                                        )}
                                    </label>
                                    <small className="text-muted" style={{ display: 'block', marginTop: '5px' }}>
                                        Max size: 5MB • Formats: JPG, PNG, GIF, WebP
                                    </small>
                                </div>

                                {/* Preview */}
                                {formData.thumbnail && (
                                    <div style={{ marginTop: '15px' }}>
                                        <img
                                            src={formData.thumbnail}
                                            alt="Thumbnail preview"
                                            style={{
                                                maxWidth: '100%',
                                                maxHeight: '200px',
                                                borderRadius: '8px',
                                                border: '2px solid var(--border-color)',
                                                objectFit: 'cover'
                                            }}
                                            onError={(e) => {
                                                e.target.style.display = 'none';
                                                e.target.nextSibling.style.display = 'block';
                                            }}
                                            onLoad={(e) => {
                                                e.target.style.display = 'block';
                                                e.target.nextSibling.style.display = 'none';
                                            }}
                                        />
                                        <small style={{ color: 'var(--error)', display: 'none' }}>
                                            ⚠️ Unable to load image. Please check the URL.
                                        </small>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="form-actions">
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => navigate('/instructor/courses')}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={loading}
                            >
                                {loading ? 'Creating...' : 'Create Course'}
                            </button>
                        </div>
                    </form>

                    <div className="create-info">
                        <h3>📝 Next Steps After Creating</h3>
                        <ul>
                            <li>Add sections to organize your content</li>
                            <li>Create lessons (video, text, quiz, assignment)</li>
                            <li>Set up quizzes and assignments</li>
                            <li>Publish your course when ready</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CourseCreate;
