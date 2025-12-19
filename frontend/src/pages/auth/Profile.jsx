import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './Profile.css';

const Profile = () => {
    const { user, updateUser } = useAuth();
    const [profileData, setProfileData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        role: user?.role || '',
        bio: user?.bio || '',
        avatar: user?.avatar || '',
        is_verified: user?.is_verified || false,
        created_at: user?.created_at || ''
    });
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({
        name: user?.name || '',
        bio: user?.bio || ''
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            const response = await api.get('/auth/profile');
            const userData = response.data.user;

            setProfileData(prev => ({ ...prev, ...userData }));
            updateUser(userData);
            setEditForm({
                name: userData.name || '',
                bio: userData.bio || ''
            });
            setError('');
        } catch (err) {
            console.error('Error fetching profile:', err);
            // Only show error if we don't have enough data from context
            if (!profileData.email) {
                setError('Failed to load profile data. Please check your connection.');
            } else {
                console.warn('Silent fetch failure, using cache.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const response = await api.put('/auth/profile', editForm);
            const updatedUser = response.data.user;

            setProfileData(updatedUser);
            updateUser(updatedUser);
            setIsEditing(false);
            setSuccess('Profile updated successfully!');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error('Error updating profile:', err);
            setError(err.response?.data?.error || 'Failed to update profile.');
        } finally {
            setLoading(false);
        }
    };

    if (loading && !profileData.email) {
        return (
            <div className="profile-container flex-center">
                <div className="pulse">Loading profile...</div>
            </div>
        );
    }

    return (
        <div className="profile-container">
            <div className="profile-card">
                <div className="profile-header">
                    <h2 className="profile-name">User Profile</h2>
                    {!isEditing && (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="btn btn-outline"
                        >
                            Edit Profile
                        </button>
                    )}
                </div>

                {error && <div className="alert alert-error mb-md">{error}</div>}
                {success && <div className="alert alert-success mb-md">{success}</div>}

                {isEditing ? (
                    <form onSubmit={handleUpdate} className="profile-form">
                        <div className="form-group">
                            <label>Full Name</label>
                            <input
                                type="text"
                                className="form-input"
                                value={editForm.name}
                                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                className="form-input"
                                value={profileData.email}
                                disabled
                            />
                            <small className="text-muted">Email cannot be changed.</small>
                        </div>
                        <div className="form-group">
                            <label>Bio</label>
                            <textarea
                                className="form-textarea"
                                rows="4"
                                value={editForm.bio}
                                onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                                placeholder="Tell us about yourself..."
                            ></textarea>
                        </div>

                        <div className="form-actions">
                            <button type="submit" className="btn-save" disabled={loading}>
                                {loading ? 'Saving...' : 'Save Changes'}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsEditing(false);
                                    setEditForm({ name: profileData.name, bio: profileData.bio });
                                }}
                                className="btn-cancel"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                ) : (
                    <div>
                        <div className="profile-info-section">
                            <div className="profile-avatar">
                                {profileData.name ? profileData.name.charAt(0).toUpperCase() : '?'}
                            </div>
                            <div className="profile-meta">
                                <h3 className="profile-name">{profileData.name}</h3>
                                <div className="profile-badges">
                                    <span className={`badge badge-${profileData.role === 'instructor' ? 'primary' : 'outline'}`}>
                                        {profileData.role.toUpperCase()}
                                    </span>
                                    {profileData.is_verified && (
                                        <span className="badge badge-success">VERIFIED</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="profile-details-grid">
                            <div className="detail-item">
                                <h4>Email Address</h4>
                                <p>{profileData.email}</p>
                            </div>
                            <div className="detail-item">
                                <h4>Member Since</h4>
                                <p>
                                    {profileData.created_at
                                        ? new Date(profileData.created_at).toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })
                                        : 'Joined recently'}
                                </p>
                            </div>
                        </div>

                        <div className="bio-section">
                            <h4>Bio</h4>
                            <div className="bio-content">
                                {profileData.bio || 'No bio provided yet.'}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Profile;
