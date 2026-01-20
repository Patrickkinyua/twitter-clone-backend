import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { studyGroupService } from '../../services/studyGroupService';
import type { StudyGroup } from '../../types';

interface StudyGroupCardProps {
  group: StudyGroup;
  onUpdate?: () => void;
}

const StudyGroupCard = ({ group, onUpdate }: StudyGroupCardProps) => {
  const { user } = useAuth();
  const isMember = group.isMember || group.members.some(m => 
    (typeof m === 'string' ? m : m._id) === user?._id
  );
  const isAdmin = group.isAdmin || group.admin._id === user?._id;

  const handleJoin = async () => {
    try {
      await studyGroupService.joinStudyGroup(group._id);
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error joining group:', error);
      alert('Failed to join group');
    }
  };

  const handleLeave = async () => {
    if (!confirm('Are you sure you want to leave this study group?')) return;
    
    try {
      await studyGroupService.leaveStudyGroup(group._id);
      if (onUpdate) onUpdate();
    } catch (error: any) {
      console.error('Error leaving group:', error);
      alert(error.response?.data?.message || 'Failed to leave group');
    }
  };

  return (
    <div className="card hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <Link to={`/study-groups/${group._id}`}>
            <h3 className="text-xl font-bold text-gray-900 hover:text-campus-primary transition-colors mb-1">
              {group.name}
            </h3>
          </Link>
          <p className="text-sm text-campus-primary font-medium mb-2">📚 {group.subject}</p>
        </div>
        {!group.isPublic && (
          <span className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded-full">Private</span>
        )}
      </div>

      {group.description && (
        <p className="text-gray-700 mb-3 line-clamp-2">{group.description}</p>
      )}

      {group.tags && group.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {group.tags.map((tag, idx) => (
            <span key={idx} className="px-2 py-1 text-xs bg-campus-light text-campus-primary rounded-full">
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between text-sm text-gray-600 mb-3">
        <div className="flex items-center space-x-4">
          <span>👥 {group.members.length}/{group.maxMembers} members</span>
          <span>👤 Admin: {group.admin.fullname}</span>
        </div>
      </div>

      {group.meetingSchedule && (group.meetingSchedule.day || group.meetingSchedule.time) && (
        <div className="mb-3 p-2 bg-campus-light rounded-lg text-sm">
          <p className="text-gray-700">
            📅 {group.meetingSchedule.day && `Every ${group.meetingSchedule.day}`}
            {group.meetingSchedule.time && ` at ${group.meetingSchedule.time}`}
            {group.meetingSchedule.location && ` - ${group.meetingSchedule.location}`}
          </p>
        </div>
      )}

      <div className="flex space-x-2 pt-3 border-t border-gray-100">
        <Link
          to={`/study-groups/${group._id}`}
          className="btn-secondary flex-1 text-center"
        >
          View Details
        </Link>
        {!isAdmin && (
          <>
            {isMember ? (
              <button
                onClick={handleLeave}
                className="btn-secondary text-red-600 hover:bg-red-50"
              >
                Leave
              </button>
            ) : (
              <button
                onClick={handleJoin}
                disabled={group.members.length >= group.maxMembers}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {group.members.length >= group.maxMembers ? 'Full' : 'Join'}
              </button>
            )}
          </>
        )}
        {isAdmin && (
          <span className="px-3 py-2 bg-campus-primary/10 text-campus-primary rounded-lg text-sm font-medium">
            Admin
          </span>
        )}
      </div>
    </div>
  );
};

export default StudyGroupCard;
