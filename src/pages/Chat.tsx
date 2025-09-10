import React, { useRef, useEffect } from 'react';
import MessageInput from '../components/MessageInput';
import '../css/Chat.css';
import { ChatMessage, ChatSession } from '../types';

interface ChatProps {
  messages: ChatMessage[];
  chatSessions: ChatSession[];
  activeChatId: number | null;
  inputMessage: string;
  setInputMessage: (message: string) => void;
  sendMessage: (message?: string | null) => void;
  isMobile: boolean;
}

const Chat: React.FC<ChatProps> = ({ 
  messages, 
  chatSessions, 
  activeChatId, 
  inputMessage, 
  setInputMessage, 
  sendMessage, 
  isMobile 
}) => {
  const chatHistoryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatHistoryRef.current) {
      chatHistoryRef.current.scrollTop = chatHistoryRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h2>Chat Assistant</h2>
      </div>
      <div className="chat-history" ref={chatHistoryRef}>
        {messages.length === 0 && !chatSessions.find(chat => chat.id === activeChatId)?.isLoading ? (
          <div className="chat-welcome-container">
            <div className="welcome-content">
              <div className="robot-section">
                <img src="/logo/s1.png" alt="Robot" className="chat-robot-logo" />
              </div>
              <div className="welcome-text-section">
                <p className="chat-welcome-subtitle">Your AI-powered business assistant. Ask me anything about your enterprise operations, analytics or strategic planning</p>
              </div>
              <div className="suggested-questions">
                <div className="suggestion-item" onClick={() => {
                  sendMessage('Which business units are creating the highest value today?');
                }}>
                  Which business units are creating the highest value today?
                </div>
                <div className="suggestion-item" onClick={() => {
                  sendMessage('How strong is customer trust in our digital-first offerings?');
                }}>
                  How strong is customer trust in our digital-first offerings?
                </div>
                <div className="suggestion-item" onClick={() => {
                  sendMessage('How is employee productivity evolving with AI adoption?');
                }}>
                  How is employee productivity evolving with AI adoption?
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            {messages.map((message, index) => (
              <div key={index} className={`message ${message.type}`}>
                <div className="message-content">
                  {message.content}
                </div>
              </div>
            ))}
            {chatSessions.find(chat => chat.id === activeChatId)?.isLoading && (
              <div className="message bot">
                <div className="message-content">Thinking...</div>
              </div>
            )}
          </>
        )}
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

export default Chat;