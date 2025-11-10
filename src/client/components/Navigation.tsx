import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Brain, Plus, Grid, Settings, LogOut } from 'lucide-react';
import './Navigation.css';

interface NavigationProps {
  user: any;
}

export default function Navigation({ user }: NavigationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand">
          <Brain size={28} className="logo-icon" />
          <span className="logo-text">MindMap Elite</span>
        </div>

        <div className="navbar-toggle" onClick={toggleMenu}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </div>

        <ul className={`navbar-menu ${isOpen ? 'active' : ''}`}>
          <li>
            <Link to="/" className="nav-link">
              Home
            </Link>
          </li>
          <li>
            <Link to="/gallery" className="nav-link flex-center">
              <Grid size={18} />
              Gallery
            </Link>
          </li>
          <li>
            <button className="nav-button primary" onClick={() => navigate('/')}>
              <Plus size={18} />
              New Map
            </button>
          </li>
          <li>
            <Link to="/settings" className="nav-link">
              <Settings size={18} />
            </Link>
          </li>
          <li className="nav-user">
            <span className="user-name">{user?.username || 'Guest'}</span>
            <button className="nav-button ghost" onClick={handleLogout}>
              <LogOut size={16} />
              Logout
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
}
