import { useState, useEffect } from 'react';
import Header from '../../components/layout/Header';
import Sidebar from '../../components/layout/Sidebar';
import StudyGroupCard from '../../components/studyGroups/StudyGroupCard';
import CreateStudyGroup from '../../components/studyGroups/CreateStudyGroup';
import { studyGroupService } from '../../services/studyGroupService';
import type { StudyGroup } from '../../types';

const StudyGroups = () => {
  const [groups, setGroups] = useState<StudyGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');

  const loadGroups = async () => {
    try {
      setLoading(true);
      const data = await studyGroupService.getAllStudyGroups({
        search: searchTerm || undefined,
        subject: subjectFilter || undefined,
        page: 1,
        limit: 50,
      });
      setGroups(data.groups || []);
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load study groups');
      console.error('Error loading groups:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGroups();
  }, [searchTerm, subjectFilter]);

  const handleGroupCreated = () => {
    setShowCreate(false);
    loadGroups();
  };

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
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">📚 Study Groups</h1>
                <p className="text-gray-600 mt-1">Find or create study groups for your courses</p>
              </div>
              <button
                onClick={() => setShowCreate(!showCreate)}
                className="btn-primary"
              >
                {showCreate ? 'Cancel' : '+ Create Group'}
              </button>
            </div>

            {/* Create Form */}
            {showCreate && (
              <CreateStudyGroup
                onGroupCreated={handleGroupCreated}
                onCancel={() => setShowCreate(false)}
              />
            )}

            {/* Filters */}
            <div className="card p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Search Groups
                  </label>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input-field"
                    placeholder="Search by name or description..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Filter by Subject
                  </label>
                  <input
                    type="text"
                    value={subjectFilter}
                    onChange={(e) => setSubjectFilter(e.target.value)}
                    className="input-field"
                    placeholder="e.g., Computer Science"
                  />
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="card p-4 bg-red-50 border-red-200 text-red-700">
                {error}
              </div>
            )}

            {/* Loading State */}
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-campus-primary"></div>
              </div>
            ) : groups.length === 0 ? (
              <div className="card p-8 text-center">
                <p className="text-gray-500 mb-4">No study groups found. 📚</p>
                <p className="text-sm text-gray-400">
                  {searchTerm || subjectFilter 
                    ? 'Try adjusting your search filters' 
                    : 'Be the first to create a study group!'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {groups.map((group) => (
                  <StudyGroupCard key={group._id} group={group} onUpdate={loadGroups} />
                ))}
              </div>
            )}
          </main>

          {/* Right Sidebar */}
          <aside className="lg:col-span-3">
            <div className="card sticky top-24">
              <h3 className="font-bold text-gray-900 mb-4">💡 Tips</h3>
              <div className="space-y-3 text-sm text-gray-600">
                <div className="p-3 bg-campus-light rounded-lg">
                  <p className="font-semibold text-gray-800 mb-1">Create a Group</p>
                  <p>Start a study group for your course and invite classmates to join.</p>
                </div>
                <div className="p-3 bg-campus-light rounded-lg">
                  <p className="font-semibold text-gray-800 mb-1">Join Groups</p>
                  <p>Browse public groups or search for specific subjects.</p>
                </div>
                <div className="p-3 bg-campus-light rounded-lg">
                  <p className="font-semibold text-gray-800 mb-1">Schedule Meetings</p>
                  <p>Set up regular meeting times and locations for your group.</p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default StudyGroups;
