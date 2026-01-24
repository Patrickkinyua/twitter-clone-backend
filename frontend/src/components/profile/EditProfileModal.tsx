import { useState, useRef, useEffect } from 'react';
import type { User } from '../../types';
import { userService } from '../../services/userService';
import { uploadService } from '../../services/uploadService';

interface EditProfileModalProps {
    user: User;
    isOpen: boolean;
    onClose: () => void;
    onUpdate: () => void;
}

const EditProfileModal = ({ user, isOpen, onClose, onUpdate }: EditProfileModalProps) => {
    const [fullname, setFullname] = useState(user.fullname);
    const [bio, setBio] = useState(user.bio || '');
    const [link, setLink] = useState(user.link || '');
    const [profileImg, setProfileImg] = useState<File | null>(null);
    const [coverImg, setCoverImg] = useState<File | null>(null);
    const [profilePreview, setProfilePreview] = useState<string | null>(null);
    const [coverPreview, setCoverPreview] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const profileInputRef = useRef<HTMLInputElement>(null);
    const coverInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen) {
            setFullname(user.fullname);
            setBio(user.bio || '');
            setLink(user.link || '');
            setProfileImg(null);
            setCoverImg(null);
            setProfilePreview(null);
            setCoverPreview(null);
            setError('');
        }
    }, [isOpen, user]);

    if (!isOpen) return null;

    const handleImageChange = (
        e: React.ChangeEvent<HTMLInputElement>,
        setFile: (file: File | null) => void,
        setPreview: (url: string | null) => void
    ) => {
        const file = e.target.files?.[0];
        if (file) {
            setFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            let profileImgUrl = user.profileimg;
            let coverImgUrl = user.coverimg;

            // Upload new images if selected
            if (profileImg) {
                const response = await uploadService.uploadFile(profileImg);
                profileImgUrl = response.url;
            }

            if (coverImg) {
                const response = await uploadService.uploadFile(coverImg);
                coverImgUrl = response.url;
            }

            // Update profile
            await userService.updateProfile({
                fullname,
                bio,
                link,
                profileimg: profileImgUrl,
                coverimg: coverImgUrl,
            });

            onUpdate();
            onClose();
        } catch (err: any) {
            console.error('Error updating profile:', err);
            setError(err.response?.data?.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
                <form onSubmit={handleSubmit} className="relative">
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b border-gray-100 sticky top-0 bg-white z-10">
                        <div className="flex items-center space-x-4">
                            <button
                                type="button"
                                onClick={onClose}
                                className="text-gray-500 hover:text-gray-700"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                            <h2 className="text-xl font-bold text-gray-900">Edit Profile</h2>
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary text-sm px-6 disabled:opacity-50"
                        >
                            {loading ? 'Saving...' : 'Save'}
                        </button>
                    </div>

                    {error && (
                        <div className="p-4 bg-red-50 text-red-600 text-sm border-b border-red-100">
                            {error}
                        </div>
                    )}

                    {/* Cover Image */}
                    <div className="relative h-32 bg-gray-100">
                        {(coverPreview || user.coverimg) && (
                            <img
                                src={coverPreview || user.coverimg}
                                alt="Cover"
                                className="w-full h-full object-cover"
                            />
                        )}
                        <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                            <button
                                type="button"
                                onClick={() => coverInputRef.current?.click()}
                                className="p-2 bg-black bg-opacity-50 rounded-full text-white hover:bg-opacity-70 transition"
                                title="Change cover photo"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-8.9l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </button>
                        </div>
                        <input
                            ref={coverInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleImageChange(e, setCoverImg, setCoverPreview)}
                        />
                    </div>

                    {/* Profile Image & Fields */}
                    <div className="px-4 pb-6">
                        <div className="relative -mt-12 mb-6 inline-block">
                            <img
                                src={
                                    profilePreview ||
                                    user.profileimg ||
                                    `https://ui-avatars.com/api/?name=${user.fullname}&background=4F46E5&color=fff`
                                }
                                alt="Profile"
                                className="w-24 h-24 rounded-full border-4 border-white object-cover bg-white"
                            />
                            <button
                                type="button"
                                onClick={() => profileInputRef.current?.click()}
                                className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30 rounded-full text-white opacity-0 hover:opacity-100 transition"
                                title="Change profile photo"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-8.9l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </button>
                            <input
                                ref={profileInputRef}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => handleImageChange(e, setProfileImg, setProfilePreview)}
                            />
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                <input
                                    type="text"
                                    value={fullname}
                                    onChange={(e) => setFullname(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-campus-primary focus:border-transparent"
                                    maxLength={50}
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                                <textarea
                                    value={bio}
                                    onChange={(e) => setBio(e.target.value)}
                                    rows={3}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-campus-primary focus:border-transparent resize-none"
                                    maxLength={160}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
                                <input
                                    type="url"
                                    value={link}
                                    onChange={(e) => setLink(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-campus-primary focus:border-transparent"
                                    placeholder="https://"
                                />
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EditProfileModal;
