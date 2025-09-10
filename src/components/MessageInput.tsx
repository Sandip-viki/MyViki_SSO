import React, { useRef, useEffect } from 'react';

interface MessageInputProps {
  inputMessage: string;
  setInputMessage: (message: string) => void;
  sendMessage: (message?: string | null) => void;
  isMobile: boolean;
}

const MessageInput: React.FC<MessageInputProps> = ({ inputMessage, setInputMessage, sendMessage, isMobile }) => {
  const messageInputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const applyTextStyling = () => {
      if (messageInputRef.current) {
        const textarea = messageInputRef.current;
        textarea.style.setProperty('color', '#ffffff', 'important');
        textarea.style.setProperty('caret-color', '#ffffff', 'important');
        textarea.style.setProperty('-webkit-text-fill-color', '#ffffff', 'important');
        textarea.style.setProperty('background-color', 'transparent', 'important');
        textarea.style.setProperty('opacity', '1', 'important');
        textarea.style.setProperty('text-shadow', 'none', 'important');
        textarea.style.setProperty('filter', 'none', 'important');
      }
    };
    
    applyTextStyling();
    const timer = setTimeout(applyTextStyling, 100);
    const timer2 = setTimeout(applyTextStyling, 500);
    return () => {
      clearTimeout(timer);
      clearTimeout(timer2);
    };
  }, []);

  useEffect(() => {
    if (messageInputRef.current) {
      const textarea = messageInputRef.current;
      textarea.style.setProperty('color', '#ffffff', 'important');
      textarea.style.setProperty('caret-color', '#ffffff', 'important');
      textarea.style.setProperty('-webkit-text-fill-color', '#ffffff', 'important');
      textarea.style.setProperty('background-color', 'transparent', 'important');
      textarea.style.setProperty('opacity', '1', 'important');
      textarea.style.setProperty('text-shadow', 'none', 'important');
      textarea.style.setProperty('filter', 'none', 'important');
    }
  }, [inputMessage]);

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter') {
      if (isMobile) {
        e.preventDefault();
        sendMessage();
      } else {
        if (e.shiftKey) {
          return;
        } else {
          e.preventDefault();
          sendMessage();
        }
      }
    }
  };

  return (
    <div className="message-input-container">
      <div className="message-input-box">
        <textarea 
          ref={messageInputRef}
          className="message-input" 
          placeholder="Type your message here..."
          value={inputMessage}
          onChange={(e) => {
            setInputMessage(e.target.value);
            if (e.target) {
              e.target.style.setProperty('color', '#ffffff', 'important');
              e.target.style.setProperty('-webkit-text-fill-color', '#ffffff', 'important');
              e.target.style.setProperty('background-color', 'transparent', 'important');
              e.target.style.setProperty('opacity', '1', 'important');
            }
          }}
          onKeyDown={handleKeyPress}
          rows={1}
          style={{color: '#ffffff !important', caretColor: '#ffffff', WebkitTextFillColor: '#ffffff !important', opacity: 1}}
        />

        <div className="input-actions">
          <button className="action-button" title="Attach document">
            <img src="/src/assets/logo/s9.png" alt="Document" className="action-icon" />
          </button>
          <button className="action-button" title="Voice recording">
            <img src="/src/assets/logo/s10.png" alt="Voice" className="action-icon" />
          </button>
          <button className="send-button" onClick={() => {
            if (inputMessage.trim()) {
              sendMessage();
            }
          }}>
            <span className="send-icon"></span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default MessageInput;