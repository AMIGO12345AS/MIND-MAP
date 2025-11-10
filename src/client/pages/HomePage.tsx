import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Download, Upload, Trash2 } from 'lucide-react';
import type { MindMap } from '../../types/index';
import './HomePage.css';

interface HomePageProps {
  user: any;
}

export default function HomePage({ user }: HomePageProps) {
  const [mindmaps, setMindmaps] = useState<MindMap[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMindmaps();
  }, []);

  const fetchMindmaps = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/mindmaps');
      const data = await response.json();
      setMindmaps(data);
    } catch (error) {
      console.error('Failed to fetch mind maps:', error);
    } finally {
      setLoading(false);
    }
  };

  const createNewMindMap = async () => {
    try {
      const response = await fetch('/api/mindmaps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'New Mind Map' }),
      });
      const mindmap = await response.json();
      navigate(`/editor/${mindmap.id}`);
    } catch (error) {
      console.error('Failed to create mind map:', error);
    }
  };

  const deleteMindMap = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this mind map?')) return;

    try {
      await fetch(`/api/mindmaps/${id}`, { method: 'DELETE' });
      setMindmaps(mindmaps.filter((m) => m.id !== id));
    } catch (error) {
      console.error('Failed to delete mind map:', error);
    }
  };

  const exportMindMap = async (id: string, format: 'json' | 'xmind' = 'json') => {
    try {
      const response = await fetch(`/api/mindmaps/${id}/export`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ format }),
      });
      const data = await response.json();

      const element = document.createElement('a');
      element.setAttribute(
        'href',
        `data:text/plain;charset=utf-8,${encodeURIComponent(JSON.stringify(data, null, 2))}`
      );
      element.setAttribute('download', `mindmap-${id}.${format === 'xmind' ? 'xmind' : 'json'}`);
      element.style.display = 'none';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    } catch (error) {
      console.error('Failed to export mind map:', error);
    }
  };

  if (loading) {
    return (
      <div className="main-container">
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="main-container">
      <div className="homepage">
        <div className="hero-section">
          <h1>Welcome to MindMap Elite</h1>
          <p>The modern, feature-rich mind mapping tool for better thinking and organization</p>
          <button className="btn-primary" onClick={createNewMindMap}>
            <Plus size={20} />
            Create New Mind Map
          </button>
        </div>

        <section className="mindmaps-section">
          <h2>Your Mind Maps</h2>

          {mindmaps.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🧠</div>
              <p>No mind maps yet. Create one to get started!</p>
              <button className="btn-secondary" onClick={createNewMindMap}>
                <Plus size={16} />
                Create First Mind Map
              </button>
            </div>
          ) : (
            <div className="mindmaps-grid">
              {mindmaps.map((mindmap) => (
                <div key={mindmap.id} className="mindmap-card">
                  <div className="card-header">
                    <h3>{mindmap.title}</h3>
                    <div className="card-actions">
                      <button
                        className="icon-btn"
                        title="Export as JSON"
                        onClick={() => exportMindMap(mindmap.id, 'json')}
                      >
                        <Download size={18} />
                      </button>
                      <button
                        className="icon-btn danger"
                        title="Delete"
                        onClick={() => deleteMindMap(mindmap.id)}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  <div className="card-body">
                    <p className="description">{mindmap.description || 'No description'}</p>
                    <div className="stats">
                      <span>Nodes: {mindmap.nodes.size || 0}</span>
                      <span>•</span>
                      <span>Modified: {new Date(mindmap.updatedAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <button className="card-link" onClick={() => navigate(`/editor/${mindmap.id}`)}>
                    Open Editor →
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="features-section">
          <h2>Why MindMap Elite?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Multiple Layouts</h3>
              <p>Mind map, hierarchy, tree, graph, and fishbone layouts to suit your thinking style</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🎨</div>
              <h3>Rich Customization</h3>
              <p>Customize colors, fonts, shapes, and themes to match your preferences</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📝</div>
              <h3>Notes & Attachments</h3>
              <p>Add detailed notes, priorities, due dates, and file attachments to nodes</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔗</div>
              <h3>Easy Sharing</h3>
              <p>Share your mind maps with custom permissions and collaboration features</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📤</div>
              <h3>Multiple Formats</h3>
              <p>Export to PNG, SVG, PDF, JSON, XMind, and FreeMind formats</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Statistics</h3>
              <p>Track node count, depth, priorities, and other useful metrics</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
