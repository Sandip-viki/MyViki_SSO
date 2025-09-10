import React from 'react';
import MessageInput from '../components/MessageInput';
import '../css/Home.css';
import { User } from '../types';

interface HomeProps {
  user: User | null;
  inputMessage: string;
  setInputMessage: (message: string) => void;
  sendMessage: (message?: string | null) => void;
  isMobile: boolean;
}

const Home: React.FC<HomeProps> = ({ user, inputMessage, setInputMessage, sendMessage, isMobile }) => {
  return (
    <div className="home-container">
      <div className="chat-welcome-container">
        <div className="welcome-content">
          <div className="robot-section">
            <img src="/src/assets/logo/s1.png" alt="Robot" className="chat-robot-logo" />
          </div>
          <div className="welcome-text-section">
            <h2 className="welcome-title">Welcome <span className="employee-name">{user?.firstName || 'Employee Name'}</span></h2>
            <p className="welcome-subtitle">Want to see how our application works?</p>
            <p className="tour-text">Let's get a tour <span className="click-here">CLICK HERE</span></p>
            <p className="configure-text">Configure Your Workspace</p>
          </div>
        </div>
      </div>
      <MessageInput 
        inputMessage={inputMessage}
        setInputMessage={setInputMessage}
        sendMessage={sendMessage}
        isMobile={isMobile}
      />
    </div>
  );
};

export default Home;