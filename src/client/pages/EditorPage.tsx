import { useState, useCallback, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, Plus, Edit2, Trash2, Settings } from 'lucide-react';
import type { MindMap, Node } from '../../types/index';
import MindMapCanvas from '../components/MindMapCanvas';
import NodeEditor from '../components/NodeEditor';
import './EditorPage.css';

export default function EditorPage(): React.ReactElement {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [mindmap, setMindmap] = useState<MindMap | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState(false);
  const [title, setTitle] = useState('');
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    fetchMindmap();
  }, [id]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
      if (e.key === 'Delete' && selectedNodeId) {
        handleDeleteNode();
      }
      if (e.key === 'Tab' && selectedNodeId) {
        e.preventDefault();
        handleAddNode();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNodeId, mindmap, handleSave, handleDeleteNode, handleAddNode]);

  const fetchMindmap = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`/api/mindmaps/${id}`);
      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();
      // Convert nodes array back to Map
      const nodesMap = new Map(data.nodes.map((n: Node) => [n.id, n]));
      setMindmap({ ...data, nodes: nodesMap });
      setTitle(data.title);
      setSelectedNodeId(data.rootNodeId);
    } catch (error) {
      console.error('Failed to load mind map:', error);
      setError('Failed to load mind map');
      setTimeout(() => navigate('/'), 2000);
    } finally {
      setLoading(false);
    }
  };

  const saveMindmap = useCallback(
    async (updatedMap: MindMap) => {
      if (!id) return;
      try {
        setError(null);
        const dataToSend = {
          ...updatedMap,
          nodes: Array.from(updatedMap.nodes.values()),
        };
        await fetch(`/api/mindmaps/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dataToSend),
        });
        setUnsavedChanges(false);
      } catch (error) {
        console.error('Failed to save mind map:', error);
        setError('Failed to save mind map');
      }
    },
    [id]
  );

  const handleAddNode = useCallback(async () => {
    if (!mindmap || !selectedNodeId) return;

    try {
      setError(null);
      const response = await fetch(`/api/mindmaps/${mindmap.id}/nodes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label: 'New Topic', parentId: selectedNodeId }),
      });

      const newNode = await response.json();
      const updated = { ...mindmap };
      updated.nodes.set(newNode.id, newNode);

      const parent = updated.nodes.get(selectedNodeId);
      if (parent) {
        parent.children.push(newNode.id);
      }

      setMindmap(updated);
      setUnsavedChanges(true);
      setSelectedNodeId(newNode.id);
      await saveMindmap(updated);
    } catch (error) {
      console.error('Failed to add node:', error);
      setError('Failed to add node');
    }
  }, [mindmap, selectedNodeId, saveMindmap]);

  const handleDeleteNode = useCallback(async () => {
    if (!mindmap || !selectedNodeId || selectedNodeId === mindmap.rootNodeId) return;

    if (!window.confirm('Delete this node and all its children?')) return;

    try {
      setError(null);
      await fetch(`/api/mindmaps/${mindmap.id}/nodes/${selectedNodeId}`, {
        method: 'DELETE',
      });

      const updated = { ...mindmap };
      const node = updated.nodes.get(selectedNodeId);
      if (node?.parentId) {
        const parent = updated.nodes.get(node.parentId);
        if (parent) {
          parent.children = parent.children.filter((id) => id !== selectedNodeId);
        }
      }

      updated.nodes.delete(selectedNodeId);
      setMindmap(updated);
      setSelectedNodeId(mindmap.rootNodeId);
      setUnsavedChanges(true);
      await saveMindmap(updated);
    } catch (error) {
      console.error('Failed to delete node:', error);
      setError('Failed to delete node');
    }
  }, [mindmap, selectedNodeId, saveMindmap]);

  const handleUpdateTitle = async () => {
    if (!mindmap) return;
    const updated = { ...mindmap, title };
    setMindmap(updated);
    setEditingTitle(false);
    setUnsavedChanges(true);
    await saveMindmap(updated);
  };

  const handleSave = async () => {
    if (!mindmap) return;
    await saveMindmap(mindmap);
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!mindmap) {
    return <div className="error-container">Mind map not found</div>;
  }

  const selectedNode = mindmap.nodes.get(selectedNodeId || '');

  return (
    <div className="editor-page">
      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="error-close">×</button>
        </div>
      )}
      
      <div className="editor-header">
        <div className="editor-title-section">
          {editingTitle ? (
            <div className="title-input-group">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={handleUpdateTitle}
                onKeyDown={(e) => e.key === 'Enter' && handleUpdateTitle()}
                autoFocus
                className="title-input"
              />
            </div>
          ) : (
            <h1 className="editor-title" onClick={() => setEditingTitle(true)}>
              {title}
              <Edit2 size={18} className="edit-icon" />
            </h1>
          )}
        </div>

        <div className="editor-actions">
          <button
            className={`save-btn ${unsavedChanges ? 'active' : ''}`}
            onClick={handleSave}
            title="Save (Ctrl+S)"
          >
            <Save size={18} />
            {unsavedChanges ? 'Save Changes' : 'Saved'}
          </button>
          <button className="add-btn" onClick={handleAddNode} title="Add child node (Tab)">
            <Plus size={18} />
            Add Node
          </button>
          <button className="delete-btn" onClick={handleDeleteNode} title="Delete node (Delete)">
            <Trash2 size={18} />
          </button>
          <button className="settings-btn">
            <Settings size={18} />
          </button>
        </div>
      </div>

      <div className="editor-content">
        <div className="canvas-container">
           <MindMapCanvas
             mindmap={mindmap}
             selectedNodeId={selectedNodeId}
             onSelectNode={setSelectedNodeId}
           />
         </div>

        <div className="sidebar">
          {selectedNode && (
            <NodeEditor
              node={selectedNode}
              mindmap={mindmap}
              onUpdate={async (updatedMindmap) => {
                // Fetch the latest version from the server to ensure consistency
                try {
                  const response = await fetch(`/api/mindmaps/${id}`);
                  const data = await response.json();
                  const nodesMap = new Map(data.nodes.map((n: Node) => [n.id, n]));
                  setMindmap({ ...data, nodes: nodesMap });
                  setUnsavedChanges(false);
                } catch (error) {
                  console.error('Failed to refresh mind map:', error);
                  // Fallback to local update if refresh fails
                  setMindmap({ ...updatedMindmap });
                  setUnsavedChanges(true);
                }
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
