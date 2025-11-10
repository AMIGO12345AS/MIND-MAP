import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import EditorPage from './pages/EditorPage';
import GalleryPage from './pages/GalleryPage';
import SettingsPage from './pages/SettingsPage';
import Navigation from './components/Navigation';
import './App.css';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initialize user from localStorage or create guest
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    } else {
      const guestUser = {
        id: `guest-${Date.now()}`,
        username: 'Guest',
        email: 'guest@mindmap.local',
      };
      localStorage.setItem('user', JSON.stringify(guestUser));
      setUser(guestUser);
    }
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <Router>
      <div className="app">
        <Navigation user={user} />
        <Routes>
          <Route path="/" element={<HomePage user={user} />} />
          <Route path="/editor/:id" element={<EditorPage user={user} />} />
          <Route path="/gallery" element={<GalleryPage user={user} />} />
          <Route path="/settings" element={<SettingsPage user={user} />} />
        </Routes>
      </div>
    </Router>
  );
}
