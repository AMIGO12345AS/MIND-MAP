import { useState } from 'react';
import { AlertCircle, Tag } from 'lucide-react';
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
  const [saving, setSaving] = useState(false);

  const handleSaveLabel = async () => {
    if (label.trim() && label !== node.label) {
      setSaving(true);
      node.label = label;
      try {
        await fetch(`/api/mindmaps/${mindmap.id}/nodes/${node.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ label }),
        });
        onUpdate(mindmap);
      } catch (error) {
        console.error('Failed to update label:', error);
        // Revert on error
        setLabel(node.label);
      } finally {
        setSaving(false);
      }
    }
    setEditMode(false);
  };

  const handleSaveNotes = async () => {
    setSaving(true);
    node.notes = notes;
    try {
      await fetch(`/api/mindmaps/${mindmap.id}/nodes/${node.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes }),
      });
      onUpdate(mindmap);
    } catch (error) {
      console.error('Failed to save notes:', error);
      // Revert on error
      setNotes(node.notes);
    } finally {
      setSaving(false);
    }
  };

  const handlePriorityChange = async (newPriority: Node['priority']) => {
    setPriority(newPriority);
    setSaving(true);
    node.priority = newPriority;
    try {
      await fetch(`/api/mindmaps/${mindmap.id}/nodes/${node.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priority: newPriority }),
      });
      onUpdate(mindmap);
    } catch (error) {
      console.error('Failed to update priority:', error);
      // Revert on error
      setPriority(node.priority);
    } finally {
      setSaving(false);
    }
  };

  const handleAddTag = async (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      const newTags = [...node.tags, tagInput.trim()];
      node.tags = newTags;
      try {
        await fetch(`/api/mindmaps/${mindmap.id}/nodes/${node.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tags: newTags }),
        });
        setTagInput('');
        onUpdate(mindmap);
      } catch (error) {
        console.error('Failed to add tag:', error);
        // Revert change on error
        node.tags = node.tags.filter((t) => t !== tagInput.trim());
      }
    }
  };

  const handleRemoveTag = async (tag: string) => {
    const originalTags = [...node.tags];
    const newTags = node.tags.filter((t) => t !== tag);
    node.tags = newTags;
    
    try {
      await fetch(`/api/mindmaps/${mindmap.id}/nodes/${node.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tags: newTags }),
      });
      onUpdate(mindmap);
    } catch (error) {
      console.error('Failed to remove tag:', error);
      // Revert change on error
      node.tags = originalTags;
    }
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

  return (
    <div className="node-editor">
      {saving && (
        <div className="saving-indicator">
          <span>Saving...</span>
        </div>
      )}
      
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
