import React, { useState } from "react";
import { projectAPI } from "../utils/api";
export default function Project({ project, onEdit }) {
  const [loading, setLoading] = useState(false);
  if (!project) {
    return <div>No project data available.</div>;
  }
  const handleCheckout = async () => {
    try {
      setLoading(true);
      await projectAPI.checkout(project._id);
      alert('Project checked out successfully!');
      window.location.reload();
    } catch (err) {
      alert('Failed to check out project');
    } finally {
      setLoading(false);
    }
  };
  return (
    <div style={{ padding: '20px', border: '1px solid #ccc', margin: '10px' }}>
      <h3>{project.name || 'Unnamed Project'}</h3>
      <p>{project.description || 'No description'}</p>
      <div>
        <button onClick={onEdit}>Edit Project</button>
        <button onClick={handleCheckout} disabled={loading}>
          {loading ? 'Loading...' : 'Check Out'}
        </button>
      </div>
    </div>
  );
}