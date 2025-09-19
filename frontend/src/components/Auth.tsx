import React, { useState } from 'react';
import AuthForm from './AuthForm';

const Auth: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);

  const toggleMode = () => {
    setIsLogin(!isLogin);
  };

  return (
    <div className="auth-page">
      <div className="auth-content">
        <h1>Todo & Chat App</h1>
        <AuthForm isLogin={isLogin} onToggle={toggleMode} />
      </div>
    </div>
  );
};

export default Auth;