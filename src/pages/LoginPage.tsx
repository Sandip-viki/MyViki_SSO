import React, { useState, useEffect } from 'react';
import '../css/LoginPage.css';
import MicrosoftLoginButton from '../components/MicrosoftLoginButton';
import authService from '../lib/authService';
import { User } from '../types';

interface LoginPageProps {
  onLogin: (user: User) => void;
}

function LoginPage({ onLogin }: LoginPageProps) {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log('Login attempt:', { email, password });
    if (onLogin) {
      onLogin({
        id: '1',
        name: 'User',
        email,
        firstName: 'User',
        lastName: ''
      });
    }
  };

  useEffect(() => {
    authService.initialize();
  }, []);

  const handleMicrosoftLogin = (user: User) => {
    console.log('Microsoft login successful:', user);
    onLogin(user);
  };

  return (
    <div className="login-container">
      <div className="content-wrapper">
        <div className="logo-section">
          <img src="/src/assets/logo/s1.png" alt="Robot" className="robot-logo" />
        </div>
        
        <div className="welcome-section">
          <h1 className="welcome-text">WELCOME</h1>
          <h2 className="to-text">TO</h2>
        </div>
        
        <div className="myviki-section">
          <img src="/src/assets/logo/miviki.png" alt="MyViki" className="myviki-logo" />
        </div>
        
        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          
          <div className="input-group">
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          
          <button type="submit" className="signin-btn">
            Sign In
          </button>
        </form>
        
        <div className="divider">
          <span>OR</span>
        </div>
        
        <MicrosoftLoginButton onLogin={handleMicrosoftLogin} />
      </div>
      
      <div className="copyright">
        Copyright © 2025 VIKI.AI. All Rights Reserved.
      </div>
    </div>
  );
}

export default LoginPage;