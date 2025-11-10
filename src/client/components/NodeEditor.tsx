import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, Tag } from 'lucide-react';
import type { Node, MindMap } from '../../types/index';
import './NodeEditor.css';

interface NodeEditorProps {
  node: Node;
  mindmap: MindMap;
  onUpdate: (mindmap: MindMap) => void;
}

export default function NodeEditor({ node, mindmap, onUpdate }: NodeEditorProps) {
  const [editMode, setEditMode] = useState(false);
  const [label, setLabel] = useState(node.label);
  const [notes, setNotes] = useState(node.notes);
  const [priority, setPriority] = useState(node.priority);
  const [tagInput, setTagInput] = useState('');

  const handleSaveLabel = async () => {
    if (label.trim() && label !== node.label) {
      node.label = label;
      await fetch(`/api/mindmaps/${mindmap.id}/nodes/${node.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label }),
      });
      onUpdate(mindmap);
    }
    setEditMode(false);
  };

  const handleSaveNotes = async () => {
    node.notes = notes;
    await fetch(`/api/mindmaps/${mindmap.id}/nodes/${node.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notes }),
    });
    onUpdate(mindmap);
  };

  const handlePriorityChange = async (newPriority: Node['priority']) => {
    setPriority(newPriority);
    node.priority = newPriority;
    await fetch(`/api/mindmaps/${mindmap.id}/nodes/${node.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ priority: newPriority }),
    });
    onUpdate(mindmap);
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      const newTags = [...node.tags, tagInput.trim()];
      node.tags = newTags;
      setTagInput('');
      onUpdate(mindmap);
    }
  };

  const handleRemoveTag = (tag: string) => {
    node.tags = node.tags.filter((t) => t !== tag);
    onUpdate(mindmap);
  };

  const handleColorChange = async (color: string) => {
    node.style.backgroundColor = color;
    await fetch(`/api/mindmaps/${mindmap.id}/nodes/${node.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ style: node.style }),
    });
    onUpdate(mindmap);
  };

  const isRoot = node.id === mindmap.rootNodeId;

  return (
    <div className="node-editor">
      <div className="editor-section">
        <h3>Node Details</h3>

        <div className="editor-item">
          <label>Label</label>
          {editMode ? (
            <div className="input-group">
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                autoFocus
              />
              <button className="save-btn" onClick={handleSaveLabel}>
                Save
              </button>
            </div>
          ) : (
            <div className="label-display" onClick={() => setEditMode(true)}>
              {node.label}
            </div>
          )}
        </div>

        <div className="editor-item">
          <label>Priority</label>
          <div className="priority-selector">
            {(['low', 'medium', 'high', 'critical'] as const).map((p) => (
              <button
                key={p}
                className={`priority-btn ${p} ${priority === p ? 'active' : ''}`}
                onClick={() => handlePriorityChange(p)}
                title={`Set priority to ${p}`}
              >
                <span className="priority-icon">
                  {p === 'critical' && <AlertCircle size={16} />}
                  {p === 'high' && '⬆'}
                  {p === 'medium' && '➡'}
                  {p === 'low' && '⬇'}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="editor-item">
          <label>Color</label>
          <div className="color-picker">
            {['#4A90E2', '#50C878', '#FFB347', '#E74C3C', '#9B59B6', '#1ABC9C'].map((color) => (
              <button
                key={color}
                className={`color-btn ${node.style.backgroundColor === color ? 'selected' : ''}`}
                style={{ backgroundColor: color }}
                onClick={() => handleColorChange(color)}
                title={`Set color to ${color}`}
              />
            ))}
          </div>
        </div>

        <div className="editor-item">
          <label>Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={handleSaveNotes}
            placeholder="Add detailed notes here..."
            className="notes-input"
          />
        </div>

        <div className="editor-item">
          <label>Tags</label>
          <div className="tags-input-group">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleAddTag}
              placeholder="Add tag and press Enter"
              className="tag-input"
            />
          </div>
          <div className="tags-list">
            {node.tags.map((tag) => (
              <span key={tag} className="tag-badge">
                <Tag size={12} />
                {tag}
                <button onClick={() => handleRemoveTag(tag)} className="tag-remove">
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="editor-item">
          <label>Metadata</label>
          <div className="metadata">
            <p>
              <span className="meta-label">Nodes under this:</span> {node.children.length}
            </p>
            <p>
              <span className="meta-label">Created:</span>{' '}
              {new Date(node.createdAt).toLocaleDateString()}
            </p>
            <p>
              <span className="meta-label">Updated:</span>{' '}
              {new Date(node.updatedAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
