import { useState } from 'react';
import { studyGroupService } from '../../services/studyGroupService';

interface CreateStudyGroupProps {
  onGroupCreated?: () => void;
  onCancel?: () => void;
}

const CreateStudyGroup = ({ onGroupCreated, onCancel }: CreateStudyGroupProps) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    subject: '',
    maxMembers: 20,
    isPublic: true,
    tags: '',
    meetingDay: '',
    meetingTime: '',
    meetingLocation: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim() || !formData.subject.trim()) {
      setError('Name and subject are required');
      return;
    }

    setLoading(true);

    try {
      const tags = formData.tags
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);

      const meetingSchedule: any = {};
      if (formData.meetingDay) meetingSchedule.day = formData.meetingDay;
      if (formData.meetingTime) meetingSchedule.time = formData.meetingTime;
      if (formData.meetingLocation) meetingSchedule.location = formData.meetingLocation;

      await studyGroupService.createStudyGroup({
        name: formData.name.trim(),
        description: formData.description.trim(),
        subject: formData.subject.trim(),
        maxMembers: formData.maxMembers,
        isPublic: formData.isPublic,
        tags: tags.length > 0 ? tags : undefined,
        meetingSchedule: Object.keys(meetingSchedule).length > 0 ? meetingSchedule : undefined,
      });

      // Reset form
      setFormData({
        name: '',
        description: '',
        subject: '',
        maxMembers: 20,
        isPublic: true,
        tags: '',
        meetingDay: '',
        meetingTime: '',
        meetingLocation: '',
      });

      if (onGroupCreated) {
        onGroupCreated();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create study group');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Create Study Group</h2>
      
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Group Name *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="input-field"
            placeholder="e.g., Advanced Algorithms Study Group"
            required
            maxLength={100}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Subject *
          </label>
          <input
            type="text"
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            className="input-field"
            placeholder="e.g., Computer Science, Mathematics"
            required
            maxLength={100}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="input-field"
            placeholder="What will you study together?"
            rows={3}
            maxLength={500}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Max Members
            </label>
            <input
              type="number"
              value={formData.maxMembers}
              onChange={(e) => setFormData({ ...formData, maxMembers: parseInt(e.target.value) || 20 })}
              className="input-field"
              min={2}
              max={100}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Visibility
            </label>
            <select
              value={formData.isPublic ? 'public' : 'private'}
              onChange={(e) => setFormData({ ...formData, isPublic: e.target.value === 'public' })}
              className="input-field"
            >
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tags (comma-separated)
          </label>
          <input
            type="text"
            value={formData.tags}
            onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
            className="input-field"
            placeholder="e.g., algorithms, data-structures, exam-prep"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Meeting Day
            </label>
            <select
              value={formData.meetingDay}
              onChange={(e) => setFormData({ ...formData, meetingDay: e.target.value })}
              className="input-field"
            >
              <option value="">Select day</option>
              <option value="Monday">Monday</option>
              <option value="Tuesday">Tuesday</option>
              <option value="Wednesday">Wednesday</option>
              <option value="Thursday">Thursday</option>
              <option value="Friday">Friday</option>
              <option value="Saturday">Saturday</option>
              <option value="Sunday">Sunday</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Time
            </label>
            <input
              type="time"
              value={formData.meetingTime}
              onChange={(e) => setFormData({ ...formData, meetingTime: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Location
            </label>
            <input
              type="text"
              value={formData.meetingLocation}
              onChange={(e) => setFormData({ ...formData, meetingLocation: e.target.value })}
              className="input-field"
              placeholder="e.g., Library Room 201"
            />
          </div>
        </div>

        <div className="flex space-x-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating...' : 'Create Group'}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="btn-secondary"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default CreateStudyGroup;
