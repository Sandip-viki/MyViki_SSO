import React, { useState } from 'react';
import authService from '../lib/authService';
import { User } from '../types';

interface MicrosoftLoginButtonProps {
  onLogin: (user: User) => void;
}

const MicrosoftLoginButton: React.FC<MicrosoftLoginButtonProps> = ({ onLogin }) => {
  const [loading, setLoading] = useState<boolean>(false);

  const handleMicrosoftLogin = async () => {
    setLoading(true);
    try {
      const result = await authService.loginWithMicrosoft();
      if (result.success && result.user) {
        onLogin(result.user);
      } else {
        console.error('Login failed:', result.error);
      }
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button 
      className="microsoft-btn" 
      onClick={handleMicrosoftLogin}
      disabled={loading}
    >
      <img src="/src/assets/logo/s11.png" alt="Microsoft" className="microsoft-logo" />
      {loading ? 'Signing in...' : 'Continue with Microsoft'}
    </button>
  );
};

export default MicrosoftLoginButton;