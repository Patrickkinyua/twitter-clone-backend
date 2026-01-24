import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Header from '../../components/layout/Header';
import Sidebar from '../../components/layout/Sidebar';
import { studyGroupService } from '../../services/studyGroupService';
import { useAuth } from '../../contexts/AuthContext';
import type { StudyGroup } from '../../types';

const StudyGroupDetail = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [group, setGroup] = useState<StudyGroup | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState<{
        name: string;
        description: string;
        subject: string;
        maxMembers: number;
        isPublic: boolean;
        meetingSchedule: { day?: string; time?: string; location?: string };
    }>({
        name: '',
        description: '',
        subject: '',
        maxMembers: 20,
        isPublic: true,
        meetingSchedule: { day: '', time: '', location: '' }
    });

    const loadGroup = async () => {
        if (!id) return;
        try {
            setLoading(true);
            const data = await studyGroupService.getStudyGroupById(id);
            setGroup(data);
            setEditForm({
                name: data.name,
                description: data.description || '',
                subject: data.subject,
                maxMembers: data.maxMembers,
                isPublic: data.isPublic,
                meetingSchedule: data.meetingSchedule || { day: '', time: '', location: '' }
            });
            setError('');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to load study group');
            console.error('Error loading group:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadGroup();
    }, [id]);

    const handleJoin = async () => {
        if (!id) return;
        try {
            await studyGroupService.joinStudyGroup(id);
            loadGroup();
        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to join group');
        }
    };

    const handleLeave = async () => {
        if (!id || !confirm('Are you sure you want to leave this group?')) return;
        try {
            await studyGroupService.leaveStudyGroup(id);
            loadGroup();
        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to leave group');
        }
    };

    const handleDelete = async () => {
        if (!id || !confirm('Are you sure you want to delete this group? This action cannot be undone.')) return;
        try {
            await studyGroupService.deleteStudyGroup(id);
            navigate('/study-groups');
        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to delete group');
        }
    };

    const handleUpdate = async () => {
        if (!id) return;
        try {
            await studyGroupService.updateStudyGroup(id, editForm);
            setIsEditing(false);
            loadGroup();
        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to update group');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Header />
                <div className="flex items-center justify-center min-h-[60vh]">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-campus-primary"></div>
                </div>
            </div>
        );
    }

    if (error || !group) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Header />
                <div className="flex items-center justify-center min-h-[60vh]">
                    <div className="text-center">
                        <p className="text-gray-500 text-lg">{error || 'Group not found'}</p>
                        <Link to="/study-groups" className="text-campus-primary hover:underline mt-2 inline-block">
                            Back to Study Groups
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const isMember = group.isMember || group.members.some(m =>
        (typeof m === 'string' ? m : m._id) === user?._id
    );
    const isAdmin = group.isAdmin || group.admin._id === user?._id;
    const isFull = group.members.length >= group.maxMembers;

    return (
        <div className="min-h-screen bg-gray-50">
            <Header />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    {/* Sidebar */}
                    <aside className="lg:col-span-3">
                        <Sidebar />
                    </aside>

                    {/* Main Content */}
                    <main className="lg:col-span-6 space-y-6">
                        {/* Back Button */}
                        <Link
                            to="/study-groups"
                            className="inline-flex items-center text-gray-600 hover:text-campus-primary transition-colors"
                        >
                            <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            Back to Groups
                        </Link>

                        {/* Group Header Card */}
                        <div className="card">
                            {/* Group Cover */}
                            <div className="h-32 rounded-t-xl bg-gradient-to-r from-campus-primary to-campus-secondary mb-4" />

                            <div className="px-4 pb-4">
                                <div className="flex items-start justify-between -mt-12 mb-4">
                                    <div className="w-24 h-24 rounded-xl bg-white shadow-lg flex items-center justify-center text-4xl border-4 border-white">
                                        📚
                                    </div>

                                    <div className="mt-16 flex space-x-2">
                                        {isAdmin ? (
                                            <>
                                                <button
                                                    onClick={() => setIsEditing(!isEditing)}
                                                    className="btn-outline"
                                                >
                                                    {isEditing ? 'Cancel' : 'Edit'}
                                                </button>
                                                <button
                                                    onClick={handleDelete}
                                                    className="btn-outline text-red-600 hover:bg-red-50 border-red-200"
                                                >
                                                    Delete
                                                </button>
                                            </>
                                        ) : isMember ? (
                                            <button
                                                onClick={handleLeave}
                                                className="btn-outline text-red-600 hover:bg-red-50"
                                            >
                                                Leave Group
                                            </button>
                                        ) : (
                                            <button
                                                onClick={handleJoin}
                                                disabled={isFull}
                                                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {isFull ? 'Group Full' : 'Join Group'}
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {isEditing ? (
                                    /* Edit Form */
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Group Name</label>
                                            <input
                                                type="text"
                                                value={editForm.name}
                                                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                                className="input-field"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                                            <input
                                                type="text"
                                                value={editForm.subject}
                                                onChange={(e) => setEditForm({ ...editForm, subject: e.target.value })}
                                                className="input-field"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                            <textarea
                                                value={editForm.description}
                                                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                                                className="input-field"
                                                rows={3}
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Max Members</label>
                                                <input
                                                    type="number"
                                                    value={editForm.maxMembers}
                                                    onChange={(e) => setEditForm({ ...editForm, maxMembers: parseInt(e.target.value) })}
                                                    className="input-field"
                                                    min={2}
                                                    max={100}
                                                />
                                            </div>
                                            <div className="flex items-center">
                                                <label className="flex items-center cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        checked={editForm.isPublic}
                                                        onChange={(e) => setEditForm({ ...editForm, isPublic: e.target.checked })}
                                                        className="mr-2"
                                                    />
                                                    <span className="text-sm text-gray-700">Public Group</span>
                                                </label>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-3 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Meeting Day</label>
                                                <input
                                                    type="text"
                                                    value={editForm.meetingSchedule.day}
                                                    onChange={(e) => setEditForm({
                                                        ...editForm,
                                                        meetingSchedule: { ...editForm.meetingSchedule, day: e.target.value }
                                                    })}
                                                    className="input-field"
                                                    placeholder="e.g., Monday"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Meeting Time</label>
                                                <input
                                                    type="text"
                                                    value={editForm.meetingSchedule.time}
                                                    onChange={(e) => setEditForm({
                                                        ...editForm,
                                                        meetingSchedule: { ...editForm.meetingSchedule, time: e.target.value }
                                                    })}
                                                    className="input-field"
                                                    placeholder="e.g., 3:00 PM"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                                                <input
                                                    type="text"
                                                    value={editForm.meetingSchedule.location}
                                                    onChange={(e) => setEditForm({
                                                        ...editForm,
                                                        meetingSchedule: { ...editForm.meetingSchedule, location: e.target.value }
                                                    })}
                                                    className="input-field"
                                                    placeholder="e.g., Library Room 101"
                                                />
                                            </div>
                                        </div>
                                        <button onClick={handleUpdate} className="btn-primary w-full">
                                            Save Changes
                                        </button>
                                    </div>
                                ) : (
                                    /* Display Info */
                                    <div>
                                        <div className="flex items-center space-x-2 mb-2">
                                            <h1 className="text-2xl font-bold text-gray-900">{group.name}</h1>
                                            {!group.isPublic && (
                                                <span className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded-full">Private</span>
                                            )}
                                        </div>
                                        <p className="text-campus-primary font-medium mb-3">📚 {group.subject}</p>
                                        {group.description && (
                                            <p className="text-gray-700 mb-4">{group.description}</p>
                                        )}

                                        {group.tags && group.tags.length > 0 && (
                                            <div className="flex flex-wrap gap-2 mb-4">
                                                {group.tags.map((tag, idx) => (
                                                    <span key={idx} className="px-2 py-1 text-xs bg-campus-light text-campus-primary rounded-full">
                                                        #{tag}
                                                    </span>
                                                ))}
                                            </div>
                                        )}

                                        <div className="flex items-center space-x-4 text-sm text-gray-600 mb-4">
                                            <span>👥 {group.members.length}/{group.maxMembers} members</span>
                                            <span>👤 Admin: {group.admin.fullname}</span>
                                        </div>

                                        {group.meetingSchedule && (group.meetingSchedule.day || group.meetingSchedule.time) && (
                                            <div className="p-3 bg-campus-light rounded-lg">
                                                <p className="font-semibold text-gray-800 mb-1">📅 Meeting Schedule</p>
                                                <p className="text-gray-700">
                                                    {group.meetingSchedule.day && `Every ${group.meetingSchedule.day}`}
                                                    {group.meetingSchedule.time && ` at ${group.meetingSchedule.time}`}
                                                    {group.meetingSchedule.location && ` - ${group.meetingSchedule.location}`}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Members Section */}
                        <div className="card">
                            <h2 className="text-xl font-bold text-gray-900 mb-4">👥 Members ({group.members.length})</h2>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                {group.members.map((member) => {
                                    const memberData = typeof member === 'string' ? null : member;
                                    if (!memberData) return null;

                                    const memberIsAdmin = memberData._id === group.admin._id;

                                    return (
                                        <Link
                                            key={memberData._id}
                                            to={`/profile/${memberData.username}`}
                                            className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                                        >
                                            <img
                                                src={memberData.profileimg || `https://ui-avatars.com/api/?name=${memberData.fullname}&background=4F46E5&color=fff`}
                                                alt={memberData.fullname}
                                                className="w-10 h-10 rounded-full"
                                            />
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-gray-900 truncate">{memberData.fullname}</p>
                                                <p className="text-xs text-gray-500 truncate">
                                                    @{memberData.username}
                                                    {memberIsAdmin && <span className="ml-1 text-campus-primary">(Admin)</span>}
                                                </p>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    </main>

                    {/* Right Sidebar */}
                    <aside className="lg:col-span-3">
                        <div className="card sticky top-24">
                            <h3 className="font-bold text-gray-900 mb-4">📊 Group Stats</h3>
                            <div className="space-y-3">
                                <div className="p-3 bg-campus-light rounded-lg">
                                    <p className="text-xs text-gray-600">Total Members</p>
                                    <p className="text-2xl font-bold text-campus-primary mt-1">
                                        {group.members.length}
                                    </p>
                                </div>
                                <div className="p-3 bg-campus-light rounded-lg">
                                    <p className="text-xs text-gray-600">Available Spots</p>
                                    <p className="text-2xl font-bold text-campus-secondary mt-1">
                                        {group.maxMembers - group.members.length}
                                    </p>
                                </div>
                                <div className="p-3 bg-campus-light rounded-lg">
                                    <p className="text-xs text-gray-600">Visibility</p>
                                    <p className="text-lg font-bold text-gray-800 mt-1">
                                        {group.isPublic ? '🌍 Public' : '🔒 Private'}
                                    </p>
                                </div>
                            </div>

                            {isMember && (
                                <div className="mt-6 pt-4 border-t border-gray-100">
                                    <p className="text-green-600 font-medium text-center">
                                        ✓ You're a member
                                    </p>
                                </div>
                            )}
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
};

export default StudyGroupDetail;
