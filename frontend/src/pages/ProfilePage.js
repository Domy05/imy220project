import React, { useState, useEffect } from "react";
import Profile from '../components/Profile';
import EditProfileForm from "../components/EditProfileForm";
import { userAPI, projectAPI } from "../utils/api";
import { useParams } from 'react-router-dom';
import "../css/ProfilePage.css";
export default function ProfilePage() {
    const { id } = useParams();
    const [user, setUser] = useState(null);
    const [userProjects, setUserProjects] = useState([]);
    const [showEdit, setShowEdit] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    const currentUserId = currentUser._id || currentUser.id || currentUser.userId;
    const isOwnProfile = !id || id === currentUserId || id === 'me';
    useEffect(() => {
        loadUserData();
    }, [id]);
    const loadUserData = async () => {
        try {
            setLoading(true);
            let userData;
            
            // For own profile, use getProfile() which relies on token
            if (!id || isOwnProfile || id === 'me') {
                userData = await userAPI.getProfile();
            } else {
                // For other users, use getById
                userData = await userAPI.getById(id);
            }
            
            setUser(userData);
            
            const allProjects = await projectAPI.getAll();
            const ownerId = userData._id || userData.id;
            const userOwnedProjects = allProjects.filter(p => p.owner === ownerId);
            setUserProjects(userOwnedProjects);
            setError(null);
        } catch (err) {
            console.error('Error loading user data:', err);
            
            // If own profile and user not found (e.g., after backend restart), redirect to login
            if ((isOwnProfile || id === 'me' || !id) && (err.message.includes('404') || err.message.includes('401'))) {
                localStorage.removeItem('user');
                localStorage.removeItem('token');
                window.location.href = '/login';
                return;
            }
            
            setError(err.message || 'Failed to load user profile');
        } finally {
            setLoading(false);
        }
    };
    const handleSaveProfile = async (updatedData) => {
        try {
            console.log('ProfilePage handleSaveProfile - received data:', updatedData);
            console.log('Is FormData:', updatedData instanceof FormData);
            
            // userAPI.updateProfile now handles both FormData and JSON
            await userAPI.updateProfile(updatedData);
            
            await loadUserData();
            setShowEdit(false);
        } catch (err) {
            console.error('Error updating profile:', err);
            alert('Failed to update profile');
        }
    };
    const handleDeleteProfile = async () => {
        if (window.confirm('Are you sure you want to delete your profile? This action cannot be undone.')) {
            try {
                await userAPI.delete(user._id);
                localStorage.removeItem('user');
                localStorage.removeItem('token');
                window.location.href = '/';
            } catch (err) {
                console.error('Error deleting profile:', err);
                alert('Failed to delete profile');
            }
        }
    };
    if (loading) return <div style={{ padding: '2rem' }}>Loading profile...</div>;
    if (error) return <div style={{ padding: '2rem' }}>{error}</div>;
    if (!user) return <div style={{ padding: '2rem' }}>User not found</div>;
    return (
        <main style={{ padding: '2rem' }}>
            {showEdit ? (
                <EditProfileForm 
                    user={user} 
                    onCancel={() => setShowEdit(false)} 
                    onSave={handleSaveProfile}
                    onDelete={isOwnProfile ? handleDeleteProfile : null}
                />
            ) : (
                <Profile 
                    user={user} 
                    projects={userProjects}
                    isOwnProfile={isOwnProfile}
                    onEdit={isOwnProfile ? () => setShowEdit(true) : null}
                />
            )}
        </main>
    );
}