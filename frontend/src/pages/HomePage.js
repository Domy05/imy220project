import React, { useState, useEffect } from "react";
import ProjectPreview from "../components/ProjectPreview";
import ProfilePreview from "../components/ProfilePreview";
import SearchInput from "../components/SearchInput";
import CreateProjectForm from "../components/CreateProjectForm";
import { projectAPI, searchAPI } from "../utils/api";
export default function HomePage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("lastModified");
  const [showCreate, setShowCreate] = useState(false);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchResults, setSearchResults] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  useEffect(() => {
    loadProjects();
  }, []);
  const loadProjects = async () => {
    try {
      setLoading(true);
      const data = await projectAPI.getAll();
      setProjects(data);
      setError(null);
    } catch (err) {
      console.error('Error loading projects:', err);
      setError('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };
  const handleCreateProject = async (projectData) => {
    try {
      await projectAPI.create(projectData);
await loadProjects();
      setShowCreate(false);
    } catch (err) {
      console.error('Error creating project:', err);
      alert('Failed to create project');
    }
  };
  const handleProjectUpdate = (updatedProject) => {
    setProjects(prevProjects => 
      prevProjects.map(p => 
        p._id === updatedProject._id ? updatedProject : p
      )
    );
  };
  const handleSearchResults = (results) => {
    setSearchResults(results);
  };
  const handleSearchTermChange = (term) => {
    setSearchTerm(term);
    if (!term.trim()) {
      setSearchResults(null);
    }
  };
  const filteredProjects = projects.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.hashtags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );
  const sortedProjects = [...filteredProjects].sort((a, b) => {
    if (sortBy === "lastModified") {
      return new Date(b.createdAt) - new Date(a.createdAt);
    } else if (sortBy === "myProjects") {
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      const currentUserId = currentUser._id;
      const aIsOwner = a.owner === currentUserId;
      const bIsOwner = b.owner === currentUserId;
      if (aIsOwner && !bIsOwner) return -1;
      if (!aIsOwner && bIsOwner) return 1;
      return new Date(b.createdAt) - new Date(a.createdAt);
    } else if (sortBy === "alphabetical") {
      return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
    }
    return 0;
  });
  if (loading) {
    return <div className="home-main"><p>Loading projects...</p></div>;
  }
  if (error) {
    return <div className="home-main"><p>{error}</p></div>;
  }
  return (
    <main className="px-4 py-8 mt-32 max-w-7xl mx-auto">
      {showCreate ? (
        <CreateProjectForm
          onCreate={handleCreateProject}
          onCancel={() => setShowCreate(false)}
        />
      ) : (
        <>
          <div className="mb-8">
            <SearchInput
              placeholder="Search projects, users, and check-ins..."
              onChange={handleSearchTermChange}
              onResults={handleSearchResults}
            />
          </div>
          <div className="flex flex-wrap items-center gap-6 mb-8">
            <button className="btn-primary">All Projects</button>
            <button
              className="btn-secondary"
              onClick={() => setShowCreate(true)}
            >
              New Project
            </button>
            <div className="flex items-center gap-3 ml-auto">
              <label htmlFor="sortBy" className="font-medium text-primary-900">Sort by:</label>
              <select
                id="sortBy"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="lastModified">Last Modified</option>
                <option value="myProjects">My Projects First</option>
                <option value="alphabetical">Alphabetical</option>
              </select>
            </div>
          </div>
          <section className="space-y-6" aria-label="Project Feed">
            {searchResults ? (
              <div className="w-full">
                <h3 className="text-2xl font-heading font-bold text-primary-900 mb-6">Search Results</h3>
                {searchResults.projects && searchResults.projects.length > 0 && (
                  <div className="mb-8">
                    <h4 className="text-xl font-semibold text-primary-900 mb-4 pb-2 border-b-2 border-gray-200">Projects ({searchResults.projects.length})</h4>
                    <div className="grid gap-4">
                      {searchResults.projects.map((project) => (
                        <ProjectPreview 
                          key={project._id} 
                          project={project} 
                          onProjectUpdate={handleProjectUpdate}
                        />
                      ))}
                    </div>
                  </div>
                )}
                {searchResults.users && searchResults.users.length > 0 && (
                  <div className="mb-8">
                    <h4 className="text-xl font-semibold text-primary-900 mb-4 pb-2 border-b-2 border-gray-200">Users ({searchResults.users.length})</h4>
                    <div className="grid gap-4">
                      {searchResults.users.map((user) => (
                        <ProfilePreview key={user._id} user={user} />
                      ))}
                    </div>
                  </div>
                )}
                {searchResults.checkins && searchResults.checkins.length > 0 && (
                  <div className="mb-8">
                    <h4 className="text-xl font-semibold text-primary-900 mb-4 pb-2 border-b-2 border-gray-200">Check-ins ({searchResults.checkins.length})</h4>
                    <div className="grid gap-4">
                      {searchResults.checkins.map((checkin) => (
                        <div key={checkin._id} className="card">
                          <h5 className="text-lg font-semibold text-primary-900 mb-2">{checkin.title}</h5>
                          <p className="text-gray-600 mb-2 leading-relaxed">{checkin.description}</p>
                          <small className="text-gray-500 italic">Project: {checkin.project?.name || 'Unknown'}</small>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {(!searchResults.projects || searchResults.projects.length === 0) &&
                 (!searchResults.users || searchResults.users.length === 0) &&
                 (!searchResults.checkins || searchResults.checkins.length === 0) && (
                  <p className="text-center text-gray-500 py-8">No results found.</p>
                )}
              </div>
            ) : (
              <div className="grid gap-4">
                {sortedProjects.length > 0 ? (
                  sortedProjects.map((project) => (
                    <ProjectPreview 
                      key={project._id} 
                      project={project} 
                      onProjectUpdate={handleProjectUpdate}
                    />
                  ))
                ) : (
                  <p className="text-center text-gray-500 py-8">No projects found.</p>
                )}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}