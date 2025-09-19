import React from 'react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  activeTab: 'todos' | 'chat';
  onTabChange: (tab: 'todos' | 'chat') => void;
}

const Navbar: React.FC<NavbarProps> = ({ activeTab, onTabChange }) => {
  const { state, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <h1>Todo & Chat App</h1>
      </div>
      
      <div className="nav-tabs">
        <button
          className={`nav-tab ${activeTab === 'todos' ? 'active' : ''}`}
          onClick={() => onTabChange('todos')}
        >
          Todos
        </button>
        <button
          className={`nav-tab ${activeTab === 'chat' ? 'active' : ''}`}
          onClick={() => onTabChange('chat')}
        >
          Chat
        </button>
      </div>

      <div className="nav-user">
        <span className="user-welcome">
          Welcome, {state.user?.username}!
        </span>
        <button onClick={handleLogout} className="logout-button">
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;