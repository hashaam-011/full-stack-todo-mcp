import React, { useState } from 'react';
import Navbar from './Navbar';
import TodoList from './TodoList';
import Chat from './Chat';

const Dashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'todos' | 'chat'>('todos');

  const handleTabChange = (tab: 'todos' | 'chat') => {
    setActiveTab(tab);
  };

  return (
    <div className="dashboard">
      <Navbar activeTab={activeTab} onTabChange={handleTabChange} />
      
      <main className="dashboard-main">
        {activeTab === 'todos' && <TodoList />}
        {activeTab === 'chat' && <Chat />}
      </main>
    </div>
  );
};

export default Dashboard;