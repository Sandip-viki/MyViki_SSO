import * as React from 'react';
import { useState, useEffect } from 'react';
import LoginPage from './pages/LoginPage';
import LandingPage from './pages/LandingPage';
import authService from './lib/authService';
import type { User } from './types';
import './App.css';
import './lib/msalTest';

function App(): React.JSX.Element {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const handleLogin = (user: User): void => {
    console.log('User logged in:', user);
    setCurrentUser(user);
    setIsLoggedIn(true);
  };

  const handleLogout = (): void => {
    setCurrentUser(null);
    setIsLoggedIn(false);
  };

  useEffect(() => {
    const initializeAuth = async (): Promise<void> => {
      try {
        await authService.initialize();
        if (authService.isAuthenticated()) {
          const user = authService.getCurrentUser();
          setCurrentUser(user);
          setIsLoggedIn(true);
        }
      } catch (error) {
        console.log('Auth initialization failed:', error);
      }
      setIsLoading(false);
    };
    initializeAuth();
  }, []);

  if (isLoading) {
    return <div className="App">Loading...</div>;
  }

  return (
    <div className="App">
      {isLoggedIn ? (
        <LandingPage user={currentUser} onLogout={handleLogout} />
      ) : (
        <LoginPage onLogin={handleLogin} />
      )}
    </div>
  );
}

export default App;