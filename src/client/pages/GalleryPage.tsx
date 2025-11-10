import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter } from 'lucide-react';
import type { MindMap } from '../../types/index';
import './GalleryPage.css';

export default function GalleryPage(): React.ReactElement {
  const [mindmaps, setMindmaps] = useState<MindMap[]>([]);
  const [filtered, setFiltered] = useState<MindMap[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'title' | 'size'>('recent');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMindmaps();
  }, []);

  useEffect(() => {
    filterAndSort();
  }, [mindmaps, searchQuery, sortBy]);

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

  const filterAndSort = () => {
    let result = mindmaps;

    // Filter by search query
    if (searchQuery) {
      result = result.filter(
        (m) =>
          m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          m.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Sort
    switch (sortBy) {
      case 'title':
        result.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'size':
        result.sort((a, b) => (b.nodes?.length || b.nodes?.size || 0) - (a.nodes?.length || a.nodes?.size || 0));
        break;
      case 'recent':
      default:
        result.sort((a, b) => b.updatedAt - a.updatedAt);
    }

    setFiltered(result);
  };

  return (
    <div className="gallery-page">
      <div className="gallery-header">
        <h1>Gallery</h1>
        <p>Explore all your mind maps</p>
      </div>

      <div className="gallery-controls">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search mind maps..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="sort-controls">
          <Filter size={20} />
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)}>
            <option value="recent">Recently Modified</option>
            <option value="title">Title (A-Z)</option>
            <option value="size">Largest First</option>
          </select>
        </div>
      </div>

      <div className="gallery-content">
        {loading ? (
          <div className="loading">
            <div className="spinner"></div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-gallery">
            <p>{mindmaps.length === 0 ? 'No mind maps yet' : 'No results found'}</p>
          </div>
        ) : (
          <div className="gallery-grid">
            {filtered.map((mindmap) => (
              <div key={mindmap.id} className="gallery-item" onClick={() => navigate(`/editor/${mindmap.id}`)}>
                <div className="item-preview">
                  <div className="preview-icon">🧠</div>
                  <div className="item-info">
                    <h3>{mindmap.title}</h3>
                    <p className="item-meta">
                      {mindmap.nodes?.length || mindmap.nodes?.size || 0} nodes • {new Date(mindmap.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
