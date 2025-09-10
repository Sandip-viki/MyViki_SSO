import React from 'react';
import '../css/Sidebar.css';
import { User, ChatSession, ChatMessage } from '../types';

interface SidebarProps {
  user: User | null;
  sidebarExpanded: boolean;
  setSidebarExpanded: (expanded: boolean) => void;
  isMobile: boolean;
  showUserMenu: boolean;
  setShowUserMenu: (show: boolean) => void;
  currentView: string;
  setCurrentView: (view: string) => void;
  chatSessions: ChatSession[];
  setChatSessions: (sessions: ChatSession[] | ((prev: ChatSession[]) => ChatSession[])) => void;
  activeChatId: number | null;
  setActiveChatId: (id: number | null) => void;
  setMessages: (messages: ChatMessage[]) => void;
  showDeleteMenu: number | null;
  setShowDeleteMenu: (id: number | null) => void;
  showDeleteConfirm: number | null;
  setShowDeleteConfirm: (id: number | null) => void;
  setSelectedCategory: (category: string) => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  user,
  sidebarExpanded,
  setSidebarExpanded,
  isMobile,
  showUserMenu,
  setShowUserMenu,
  currentView,
  setCurrentView,
  chatSessions,
  setChatSessions,
  activeChatId,
  setActiveChatId,
  setMessages,
  showDeleteMenu,
  setShowDeleteMenu,
  showDeleteConfirm,
  setShowDeleteConfirm,
  setSelectedCategory,
  onLogout
}) => {
  const toggleSidebar = () => {
    if (isMobile) {
      setSidebarExpanded(false);
    } else {
      setSidebarExpanded(!sidebarExpanded);
    }
    setShowUserMenu(false);
  };

  const toggleUserMenu = () => {
    setShowUserMenu(!showUserMenu);
  };

  const handleSignOut = () => {
    setShowUserMenu(false);
    if (onLogout) {
      onLogout();
    }
  };

  const handleNewChat = () => {
    if (currentView === 'chat' && activeChatId) {
      const newChatId = Date.now();
      setChatSessions(prev => [...prev, { id: newChatId, sessionId: '', name: `Chat ${prev.length + 1}`, messages: [], isLoading: false }]);
      setActiveChatId(newChatId);
      setMessages([]);
    } else if (activeChatId) {
      const activeChat = chatSessions.find(chat => chat.id === activeChatId);
      if (activeChat) {
        setMessages(activeChat.messages);
      }
      setCurrentView('chat');
    } else {
      const newChatId = Date.now();
      setChatSessions(prev => [...prev, { id: newChatId, sessionId: '', name: `Chat ${prev.length + 1}`, messages: [], isLoading: false }]);
      setActiveChatId(newChatId);
      setMessages([]);
      setCurrentView('chat');
    }
    
    if (isMobile) {
      setSidebarExpanded(false);
    }
  };

  return (
    <div className={`sidebar ${sidebarExpanded ? 'expanded' : 'collapsed'} ${isMobile ? 'mobile' : ''}`}>
      <div className="sidebar-header">
        <div className="header-content">
          {sidebarExpanded && (
            <img src="/src/assets/logo/miviki.png" alt="MyViki" className="sidebar-myviki-logo" onClick={() => setCurrentView('home')} style={{ cursor: 'pointer' }} />
          )}
          {sidebarExpanded && (
            <button className="sidebar-toggle" onClick={toggleSidebar}>
              <img src="/src/assets/logo/s2.png" alt="Menu" className="menu-icon" />
            </button>
          )}
        </div>
        {!sidebarExpanded && (
          <div className="collapsed-logo">
            <img src="/src/assets/logo/miviki.png" alt="MyViki" className="sidebar-myviki-logo-collapsed" onClick={() => setCurrentView('home')} style={{ cursor: 'pointer' }} />
          </div>
        )}
      </div>

      <div className="sidebar-content">
        {!sidebarExpanded && (
          <button className="sidebar-toggle collapsed-nav-toggle" onClick={toggleSidebar}>
            <img src="/src/assets/logo/s12.png" alt="Menu" className="menu-icon" />
          </button>
        )}

        <div className="sidebar-item" onClick={() => {
          setCurrentView('myspace');
          if (isMobile) {
            setSidebarExpanded(false);
          }
        }}>
          <img src="/src/assets/logo/s3.png" alt="My Space" className="sidebar-icon" />
          {sidebarExpanded && <span>My Space</span>}
        </div>

        <div className="sidebar-item" onClick={handleNewChat}>
          <img src="/src/assets/logo/s4.png" alt="New Chat" className="sidebar-icon" />
          {sidebarExpanded && <span>New Chat</span>}
        </div>

        <div className="sidebar-item" onClick={() => {
          setCurrentView('favorites');
          setSelectedCategory('');
          if (isMobile) {
            setSidebarExpanded(false);
          }
        }}>
          <img src="/src/assets/logo/s5.png" alt="My Favorite" className="sidebar-icon" />
          {sidebarExpanded && <span>My Favorite</span>}
        </div>

        {sidebarExpanded && (
          <div className="chats-section">
            <span className="chats-text">CHATS</span>
            <div className="chats-list">
              {[...chatSessions].reverse().map(chat => (
                <div key={chat.id} className={`chat-history-item ${activeChatId === chat.id ? 'active' : ''}`}
                  onClick={() => {
                    if (showDeleteMenu === chat.id) {
                      setShowDeleteMenu(null);
                      setShowDeleteConfirm(null);
                    } else {
                      setActiveChatId(chat.id);
                      setMessages(chat.messages || []);
                      setCurrentView('chat');
                    }
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    setShowDeleteMenu(chat.id);
                    setShowDeleteConfirm(null);
                  }}>
                  <span>{chat.name}</span>
                  {showDeleteMenu === chat.id && (
                    <div className="delete-menu-popup">
                      <button className="delete-option" onClick={(e) => {
                        e.stopPropagation();
                        setShowDeleteMenu(null);
                        setShowDeleteConfirm(chat.id);
                      }}>Delete</button>
                    </div>
                  )}
                  {showDeleteConfirm === chat.id && (
                    <div className="delete-confirm-popup">
                      <p>Delete this chat?</p>
                      <div className="confirm-buttons">
                        <button className="confirm-yes" onClick={(e) => {
                          e.stopPropagation();
                          setChatSessions(prev => prev.filter(c => c.id !== chat.id));
                          if (activeChatId === chat.id) {
                            setActiveChatId(null);
                            setMessages([]);
                            setCurrentView('home');
                          }
                          setShowDeleteConfirm(null);
                        }}>Yes Confirm</button>
                        <button className="confirm-no" onClick={(e) => {
                          e.stopPropagation();
                          setShowDeleteConfirm(null);
                        }}>No</button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="sidebar-footer">
        <div className="user-section">
          <div className="sidebar-item user-item" onClick={toggleUserMenu}>
            <img src="/src/assets/logo/s6.png" alt="User" className="sidebar-icon" />
            {sidebarExpanded && <span>{user?.name || 'User'}</span>}
          </div>

          {showUserMenu && (
            <div className="user-menu">
              <div className="user-name">{user?.name || 'Employee Name'}</div>
              <div className="user-email">{user?.email || 'user@example.com'}</div>
              <button className="sign-out-btn" onClick={handleSignOut}>
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;