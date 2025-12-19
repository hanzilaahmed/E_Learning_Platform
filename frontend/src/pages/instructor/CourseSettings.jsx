import { useState, useEffect } from 'react';
import api from '../../services/api';

const CourseSettings = ({ courseId, initialData, onUpdate }) => {
    const [editForm, setEditForm] = useState({
        title: '',
        description: '',
        category_id: '',
        level: 'beginner',
        price: '',
        thumbnail: '',
        status: 'draft'
    });
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);

    const categories = [
        { id: 1, name: 'Web Development' },
        { id: 2, name: 'Data Science' },
        { id: 3, name: 'Mobile Development' },
        { id: 4, name: 'Design' },
        { id: 5, name: 'Business' },
        { id: 6, name: 'Photography' }
    ];

    useEffect(() => {
        if (initialData) {
            setEditForm({
                title: initialData.title || '',
                description: initialData.description || '',
                category_id: initialData.category_id || '',
                level: initialData.level || 'beginner',
                price: initialData.price || 0,
                thumbnail: initialData.thumbnail || '',
                status: initialData.status || 'draft'
            });
        }
    }, [initialData]);

    const handleUpdateCourse = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const response = await api.put(`/courses/${courseId}`, {
                ...editForm,
                price: parseFloat(editForm.price)
            });
            alert('Course updated successfully!');
            if (onUpdate) onUpdate(response.data.course);
        } catch (err) {
            console.error(err);
            alert('Failed to update course');
        } finally {
            setLoading(false);
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            alert('Image size must be less than 5MB');
            return;
        }

        setUploading(true);
        try {
            const formData = new FormData();
            formData.append('thumbnail', file);

            const response = await api.post('/upload/thumbnail', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            const baseUrl = api.defaults.baseURL.replace('/api', '');
            const fullUrl = `${baseUrl}${response.data.url}`;

            setEditForm(prev => ({ ...prev, thumbnail: fullUrl }));
        } catch (err) {
            console.error('Upload error:', err);
            alert('Failed to upload image');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="card p-lg">
            <h3>Course Settings</h3>
            <p className="text-muted mb-lg">Manage your course details</p>

            <form onSubmit={handleUpdateCourse}>
                <div className="input-group">
                    <label className="input-label">Course Title</label>
                    <input
                        className="input"
                        value={editForm.title}
                        onChange={e => setEditForm({ ...editForm, title: e.target.value })}
                    />
                </div>

                <div className="input-group">
                    <label className="input-label">Description</label>
                    <textarea
                        className="input"
                        rows="5"
                        value={editForm.description}
                        onChange={e => setEditForm({ ...editForm, description: e.target.value })}
                    />
                </div>

                <div className="grid-2 gap-md">
                    <div className="input-group">
                        <label className="input-label">Category</label>
                        <select
                            className="input"
                            value={editForm.category_id}
                            onChange={e => setEditForm({ ...editForm, category_id: e.target.value })}
                        >
                            <option value="">Select Category</option>
                            {categories.map(c => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="input-group">
                        <label className="input-label">Level</label>
                        <select
                            className="input"
                            value={editForm.level}
                            onChange={e => setEditForm({ ...editForm, level: e.target.value })}
                        >
                            <option value="beginner">Beginner</option>
                            <option value="intermediate">Intermediate</option>
                            <option value="advanced">Advanced</option>
                        </select>
                    </div>
                </div>

                <div className="grid-2 gap-md">
                    <div className="input-group">
                        <label className="input-label">Price ($)</label>
                        <input
                            type="number"
                            className="input"
                            value={editForm.price}
                            onChange={e => setEditForm({ ...editForm, price: e.target.value })}
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label">Status</label>
                        <select
                            className="input"
                            value={editForm.status}
                            onChange={e => setEditForm({ ...editForm, status: e.target.value })}
                        >
                            <option value="draft">Draft</option>
                            <option value="published">Published</option>
                            <option value="archived">Archived</option>
                        </select>
                    </div>
                </div>

                <div className="input-group">
                    <label className="input-label">Thumbnail Image</label>
                    <div className="flex gap-md align-start">
                        {editForm.thumbnail && (
                            <img
                                src={editForm.thumbnail}
                                alt="Preview"
                                style={{ width: '200px', borderRadius: '8px', border: '1px solid #333' }}
                            />
                        )}
                        <div className="flex-col gap-sm">
                            <input
                                type="text"
                                className="input"
                                placeholder="Image URL"
                                value={editForm.thumbnail}
                                onChange={e => setEditForm({ ...editForm, thumbnail: e.target.value })}
                            />
                            <div className="text-muted text-center">- OR -</div>
                            <label className="btn btn-outline" style={{ cursor: uploading ? 'wait' : 'pointer' }}>
                                {uploading ? 'Uploading...' : '📁 Upload Image'}
                                <input
                                    type="file"
                                    accept="image/*"
                                    hidden
                                    onChange={handleImageUpload}
                                    disabled={uploading}
                                />
                            </label>
                        </div>
                    </div>
                </div>

                <div className="mt-lg flex justify-end">
                    <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                        {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CourseSettings;
