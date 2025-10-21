import React, { useState } from "react";
import "../css/EditProjectForm.css";
export default function EditProjectForm({ project, onSave, onCancel }) {
  const [name, setName] = useState(project?.name || "Campus Notes");
  const [description, setDescription] = useState(project?.description || "Sharing lecture notes with versioning.");
const [tags, setTags] = useState(project?.tags?.join(", ") || "react, express");
const [contributors, setContributors] = useState(project?.contributors || ["messi", "jordon"]);
const [newContributor, setNewContributor] = useState("");
const [files, setFiles] = useState(project?.files || [
    { id: 'f1', path: 'file1.js', size: 1024 },
    { id: 'f2', path: 'file2.js', size: 2048 },
    { id: 'f3', path: 'server.js', size: 4096 }
  ]);
const submit = (e) => {
    e.preventDefault();
    onSave?.({
      name,
      description,
tags: tags.split(",").map(t => t.trim()),
      contributors,
      files
    });
  };
  const addContributor = (e) => {
    e.preventDefault();
if (newContributor && !contributors.includes(newContributor)) {
setContributors([...contributors, newContributor]);
setNewContributor("");
    }
  };
  const handleFileUpload = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const newFiles = selectedFiles.map((file, index) => ({
      id: `new_${Date.now()}_${index}`,
      path: file.name,
      size: file.size
    }));
    setFiles(prevFiles => [...prevFiles, ...newFiles]);
e.target.value = "";
  };
  const removeFile = (fileId) => {
    setFiles(files.filter(file => file.id !== fileId));
  };
  return (
    <div className="edit-project-form-container">
      <div className="edit-project-form-content">
        <div className="edit-project-form-left">
          <form onSubmit={submit} aria-label="Edit project">
            <fieldset>
              <legend>Edit Project</legend>
              <label>
                Project Name
                <input
value={name}
onChange={e => setName(e.target.value)}
                  placeholder="Name of the project"
                />
              </label>
              <label>
                Description
                <textarea
value={description}
onChange={e => setDescription(e.target.value)}
                  placeholder="Project description"
                />
              </label>
              <label>
                Tags (comma separated)
                <input
value={tags}
onChange={e => setTags(e.target.value)}
                  placeholder="e.g., react, express"
                />
              </label>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit">Save Changes</button>
                {onCancel && (
                  <button type="button" onClick={onCancel}>
                    Cancel & Go Back
                  </button>
                )}
              </div>
            </fieldset>
          </form>
        </div>
        <div className="edit-project-form-right">
          <div style={{ marginBottom: "32px" }}>
            <label><strong>Contributors</strong></label>
            <input
              type="text"
value={newContributor}
onChange={e => setNewContributor(e.target.value)}
              placeholder="Add the name of a contributor"
              style={{ width: '100%', marginBottom: '8px' }}
            />
            <button type="button" onClick={addContributor}>Add Contributors</button>
            <ul style={{ marginTop: '12px' }}>
              {contributors.length === 0 ? (
<li>There aren't contributors yet.</li>
              ) : (
contributors.map((c, idx) => <li key={idx}>{c}</li>)
              )}
            </ul>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <label><strong>Project Files</strong></label>
            <div>
              <input
                type="file"
                id="file-upload"
                multiple
                onChange={handleFileUpload}
                style={{ display: 'none' }}
              />
              <label 
                htmlFor="file-upload"
                style={{
                  background: '#007bff',
                  color: 'white',
                  padding: '6px 12px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '0.9rem',
                  border: 'none'
                }}
              >
                Upload Files
              </label>
            </div>
          </div>
          <ul>
            {files.length === 0 ? (
              <li>No files yet.</li>
            ) : (
              files.map(file => (
                <li key={file.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span>{file.path} ({file.size} bytes)</span>
                  <button 
                    type="button"
                    onClick={() => removeFile(file.id)}
                    style={{
                      background: '#dc3545',
                      color: 'white',
                      border: 'none',
                      borderRadius: '3px',
                      padding: '2px 6px',
                      cursor: 'pointer',
                      fontSize: '0.8rem'
                    }}
                  >
                    Remove
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}