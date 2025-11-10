import React, { useState } from 'react';
import { Save, Upload, Download, Trash2 } from 'lucide-react';
import './SettingsPage.css';

interface SettingsPageProps {
  user: any;
}

export default function SettingsPage({ user }: SettingsPageProps) {
  const [settings, setSettings] = useState({
    theme: localStorage.getItem('theme') || 'light',
    autoSave: localStorage.getItem('autoSave') !== 'false',
    notifications: localStorage.getItem('notifications') !== 'false',
  });

  const handleSaveSettings = () => {
    localStorage.setItem('theme', settings.theme);
    localStorage.setItem('autoSave', String(settings.autoSave));
    localStorage.setItem('notifications', String(settings.notifications));
    alert('Settings saved successfully!');
  };

  const handleClearAllData = () => {
    if (window.confirm('This will delete all local mind maps. Are you sure?')) {
      localStorage.clear();
      window.location.href = '/';
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <h1>Settings</h1>
        <p>Customize your MindMap Elite experience</p>
      </div>

      <div className="settings-content">
        <div className="settings-section">
          <h2>Appearance</h2>
          <div className="setting-item">
            <label>Theme</label>
            <select value={settings.theme} onChange={(e) => setSettings({ ...settings, theme: e.target.value })}>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="auto">Auto</option>
            </select>
          </div>
        </div>

        <div className="settings-section">
          <h2>Preferences</h2>
          <div className="setting-item checkbox">
            <input
              type="checkbox"
              id="autoSave"
              checked={settings.autoSave}
              onChange={(e) => setSettings({ ...settings, autoSave: e.target.checked })}
            />
            <label htmlFor="autoSave">Auto-save changes</label>
          </div>
          <div className="setting-item checkbox">
            <input
              type="checkbox"
              id="notifications"
              checked={settings.notifications}
              onChange={(e) => setSettings({ ...settings, notifications: e.target.checked })}
            />
            <label htmlFor="notifications">Enable notifications</label>
          </div>
        </div>

        <div className="settings-section">
          <h2>Data & Storage</h2>
          <div className="setting-item">
            <p className="info-text">
              Your mind maps are stored locally in your browser. You can export them anytime.
            </p>
          </div>
          <div className="button-group">
            <button className="btn-secondary">
              <Download size={18} />
              Export All Data
            </button>
            <button className="btn-secondary">
              <Upload size={18} />
              Import Data
            </button>
          </div>
        </div>

        <div className="settings-section danger">
          <h2>Danger Zone</h2>
          <p className="warning-text">These actions cannot be undone.</p>
          <button className="btn-danger" onClick={handleClearAllData}>
            <Trash2 size={18} />
            Clear All Data
          </button>
        </div>

        <div className="settings-actions">
          <button className="btn-primary" onClick={handleSaveSettings}>
            <Save size={18} />
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
