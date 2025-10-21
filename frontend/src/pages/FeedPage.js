import React, { useState, useEffect } from 'react';
import FeedList from '../components/FeedList';
import { projectAPI, checkinsAPI } from '../utils/api';
export default function FeedPage() {
  const [projects, setProjects] = useState([]);
  const [checkins, setCheckins] = useState([]);
  const [filteredCheckins, setFilteredCheckins] = useState([]);
  const [filterProjectId, setFilterProjectId] = useState('global');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    loadData();
  }, []);
  useEffect(() => {
    if (filterProjectId === 'global') {
      setFilteredCheckins(checkins);
    } else {
      setFilteredCheckins(checkins.filter(checkin => 
        checkin.projectId === filterProjectId || 
        checkin.project === filterProjectId ||
        (typeof checkin.project === 'object' && checkin.project._id === filterProjectId) ||
        (typeof checkin.project === 'object' && checkin.project.toString() === filterProjectId)
      ));
    }
  }, [filterProjectId, checkins]);
  const loadData = async () => {
    try {
      setLoading(true);
      const [projectsData, checkinsData] = await Promise.all([
        projectAPI.getAll(),
        checkinsAPI.getAll()
      ]);
      setProjects(projectsData || []);
      setCheckins(checkinsData || []);
      setError(null);
    } catch (err) {
      console.error('Error loading feed data:', err);
      setError('Failed to load feed data');
    } finally {
      setLoading(false);
    }
  };
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const currentUserId = currentUser._id || currentUser.id || currentUser.userId;
  const userProjects = projects.filter(project => {
    const projectOwnerId = typeof project.owner === 'object' ? project.owner._id || project.owner.toString() : project.owner;
    const projectMembers = project.members || project.contributors || [];
    return projectOwnerId === currentUserId || 
           projectMembers.includes(currentUserId) ||
           projectMembers.some(member => 
             (typeof member === 'object' ? member._id || member.toString() : member) === currentUserId
           );
  });
  if (loading) {
    return (
      <main className="container mx-auto px-4 mt-32">
        <div className="text-center">
          <p className="text-lg">Loading feed...</p>
        </div>
      </main>
    );
  }
  if (error) {
    return (
      <main className="container mx-auto px-4 mt-32">
        <div className="text-center text-red-600">
          <p className="text-lg mb-4">{error}</p>
          <button onClick={loadData} className="btn-primary">
            Retry
          </button>
        </div>
      </main>
    );
  }
  return (
    <main className="container mx-auto px-4 mt-32">
      <h1 className="text-3xl font-bold text-center mb-8 text-primary-900">Project Feed</h1>
      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-4">
          <button
            onClick={() => setFilterProjectId('global')}
            className={`px-6 py-3 font-semibold rounded-full transition-all duration-300 ${
              filterProjectId === 'global'
                ? 'bg-primary-900 text-white shadow-lg'
                : 'bg-gray-100 text-primary-900 hover:bg-primary-100'
            }`}
          >
            Global Feed ({checkins.length})
          </button>
          {userProjects.length > 0 && (
            <div className="flex items-center gap-2">
              <label htmlFor="local-feed" className="font-semibold text-primary-900">
                Filter by Project:
              </label>
              <select
                id="local-feed"
                value={filterProjectId === 'global' ? '' : filterProjectId}
                onChange={e => setFilterProjectId(e.target.value || 'global')}
                className={`px-4 py-2 rounded-lg border-2 font-medium transition-all duration-300 ${
                  filterProjectId !== 'global'
                    ? 'border-primary-900 bg-primary-900 text-white'
                    : 'border-gray-300 bg-white text-primary-900'
                }`}
              >
                <option value="">Choose a project...</option>
                {userProjects.map(project => (
                  <option key={project._id} value={project._id}>
                    {project.name} 
                    {filterProjectId === project._id ? ` (${filteredCheckins.length})` : ''}
                  </option>
                ))}
              </select>
            </div>
          )}
          {userProjects.length === 0 && (
            <p className="text-gray-600 italic bg-gray-50 px-4 py-2 rounded-lg text-sm">
              You don't have any projects yet. Create or join a project to see project-specific feeds!
            </p>
          )}
        </div>
        {filterProjectId !== 'global' && (
          <div className="mt-4 p-4 bg-primary-50 border border-primary-200 rounded-lg text-primary-900">
            <strong>Showing activity for:</strong> {userProjects.find(p => p._id === filterProjectId)?.name || 'Selected Project'} 
            ({filteredCheckins.length} {filteredCheckins.length === 1 ? 'entry' : 'entries'})
          </div>
        )}
      </div>
      <FeedList messages={filteredCheckins} />
    </main>
  );
}
