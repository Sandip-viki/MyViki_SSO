import React, { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Chat from "./Chat";
import Home from "./Home";
import MySpace from "./MySpace";
import Favorites from "./Favorites";
import cacheCleanupManager from "../lib/cacheCleanup";
import "../lib/cacheDebug";
import "../lib/debugNews";
import "../css/LandingPage.css";
import { User, NewsItem, ChatMessage, ChatSession } from "../types";

interface LandingPageProps {
  user: User | null;
  onLogout: () => void;
}

function LandingPage({ user, onLogout }: LandingPageProps) {
  const [sidebarExpanded, setSidebarExpanded] = useState<boolean>(
    window.innerWidth > 768
  );
  const [isMobile, setIsMobile] = useState<boolean>(window.innerWidth <= 768);
  const [showUserMenu, setShowUserMenu] = useState<boolean>(false);
  const [currentView, setCurrentView] = useState<string>("home");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [newsData, setNewsData] = useState<NewsItem[]>([]);
  const [categoryNewsData, setCategoryNewsData] = useState<{[key: string]: NewsItem[]}>({});
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [bookmarkedNews, setBookmarkedNews] = useState<NewsItem[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState<string>("");
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [activeChatId, setActiveChatId] = useState<number | null>(null);
  const [showDeleteMenu, setShowDeleteMenu] = useState<number | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);

  const fetchNews = async (category: string = "Technology and Digital Transformation") => {
    try {
      const { default: newsCacheService } = await import('../lib/newsCacheService');
      const newsData = await newsCacheService.getNews(category);
      setNewsData(newsData || []);
    } catch (error) {
      console.error("Error fetching news:", error);
    }
  };

  useEffect(() => {
    fetchNews();
    loadBookmarkedNews();
    cacheCleanupManager.startAutoCleanup();

    if (window.innerWidth <= 768) {
      setSidebarExpanded(false);
    }

    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (!mobile) {
        setSidebarExpanded(true);
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      cacheCleanupManager.stopAutoCleanup();
    };
  }, []);

  const saveBookmarkedNews = async (news: NewsItem) => {
    try {
      const saved = JSON.parse(localStorage.getItem("bookmarkedNews") || "[]");
      const updated = [...saved, news];
      localStorage.setItem("bookmarkedNews", JSON.stringify(updated));
      console.log('Bookmark saved:', news.title);
    } catch (error) {
      console.error('Error saving bookmark:', error);
    }
  };

  const removeBookmarkedNews = async (newsId: string) => {
    try {
      const saved = JSON.parse(localStorage.getItem("bookmarkedNews") || "[]");
      const updated = saved.filter((news: NewsItem) => news.article_id !== newsId);
      localStorage.setItem("bookmarkedNews", JSON.stringify(updated));
      console.log('Bookmark removed:', newsId);
    } catch (error) {
      console.error('Error removing bookmark:', error);
    }
  };

  const loadBookmarkedNews = async () => {
    try {
      const saved = JSON.parse(localStorage.getItem('bookmarkedNews') || '[]');
      setBookmarkedNews(saved);
      setWishlist(saved.map((news: NewsItem) => news.article_id));
      console.log('Loaded bookmarks:', saved.length);
    } catch (error) {
      console.error('Error loading bookmarks:', error);
      setBookmarkedNews([]);
      setWishlist([]);
    }
  };

  const toggleWishlist = (newsId: string) => {
    let news = newsData.find((n) => n.article_id === newsId);
    if (!news) {
      for (const categoryNews of Object.values(categoryNewsData)) {
        news = categoryNews.find((n) => n.article_id === newsId);
        if (news) break;
      }
    }
    if (wishlist.includes(newsId)) {
      setWishlist((prev) => prev.filter((id) => id !== newsId));
      setBookmarkedNews((prev) => prev.filter((n) => n.article_id !== newsId));
      removeBookmarkedNews(newsId);
    } else {
      setWishlist((prev) => [...prev, newsId]);
      if (news) {
        setBookmarkedNews((prev) => [...prev, news]);
        saveBookmarkedNews(news);
      }
    }
  };

  const sendMessage = async (directMessage: string | null = null) => {
    const messageToSend = directMessage || inputMessage;
    if (!messageToSend.trim()) return;
    
    let currentChatId = activeChatId;
    
    if (currentView === 'home') {
      currentChatId = Date.now();
      setChatSessions(prev => [...prev, { id: currentChatId!, sessionId: null, name: `Chat ${prev.length + 1}`, messages: [], isLoading: false }]);
      setActiveChatId(currentChatId);
      setCurrentView('chat');
    }
    
    const userMessage: ChatMessage = { type: 'user', content: messageToSend };
    let currentMessages: ChatMessage[] = [];
    
    if (currentChatId) {
      const currentChat = chatSessions.find(chat => chat.id === currentChatId);
      currentMessages = currentChat ? currentChat.messages : [];
    }
    
    const newMessages = [...currentMessages, userMessage];
    setMessages(newMessages);
    
    if (currentChatId) {
      setChatSessions(prev => prev.map(chat => {
        if (chat.id === currentChatId) {
          const updatedChat = { ...chat, messages: newMessages, isLoading: true };
          if (chat.name.startsWith('Chat ') && newMessages.length === 1) {
            updatedChat.name = messageToSend.length > 30 ? messageToSend.substring(0, 30) + '...' : messageToSend;
          }
          return updatedChat;
        }
        return chat;
      }));
    }
    setInputMessage('');
    
    try {
      const response = await fetch(import.meta.env.VITE_CHAT_API_URL!, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt: messageToSend })
      });
      
      const data = await response.json();
      const botMessage: ChatMessage = { type: 'bot', content: data.response || 'Sorry, I could not process your request.' };
      const updatedMessages = [...newMessages, botMessage];
      
      setMessages(updatedMessages);
      
      if (currentChatId) {
        setChatSessions(prev => prev.map(chat => 
          chat.id === currentChatId ? { ...chat, messages: updatedMessages, isLoading: false } : chat
        ));
      }
    } catch (error) {
      console.error('Error:', error);
      const errorMessage: ChatMessage = { type: 'bot', content: 'Sorry, there was an error processing your request.' };
      const errorMessages = [...newMessages, errorMessage];
      
      setMessages(errorMessages);
      
      if (currentChatId) {
        setChatSessions(prev => prev.map(chat => 
          chat.id === currentChatId ? { ...chat, messages: errorMessages, isLoading: false } : chat
        ));
      }
    }
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case "home":
        return (
          <Home
            user={user}
            inputMessage={inputMessage}
            setInputMessage={setInputMessage}
            sendMessage={sendMessage}
            isMobile={isMobile}
          />
        );
      case "chat":
        return (
          <Chat
            messages={messages}
            chatSessions={chatSessions}
            activeChatId={activeChatId}
            inputMessage={inputMessage}
            setInputMessage={setInputMessage}
            sendMessage={sendMessage}
            isMobile={isMobile}
          />
        );
      case "myspace":
        return <MySpace />;
      case "favorites":
        return (
          <Favorites
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            categoryNewsData={categoryNewsData}
            setCategoryNewsData={setCategoryNewsData}
            wishlist={wishlist}
            toggleWishlist={toggleWishlist}
            bookmarkedNews={bookmarkedNews}
          />
        );
      default:
        return (
          <Home
            user={user}
            inputMessage={inputMessage}
            setInputMessage={setInputMessage}
            sendMessage={sendMessage}
            isMobile={isMobile}
          />
        );
    }
  };

  return (
    <div className="landing-container">
      {isMobile && !sidebarExpanded && (
        <button
          className="mobile-hamburger"
          onClick={() => setSidebarExpanded(true)}
        >
          <img
            src="/src/assets/logo/s14.png"
            alt="Menu"
            style={{
              width: "18px",
              height: "18px",
              filter: "brightness(0) invert(1)",
            }}
          />
        </button>
      )}

      {isMobile && sidebarExpanded && (
        <div
          className="mobile-overlay active"
          onClick={() => setSidebarExpanded(false)}
        ></div>
      )}

      <Sidebar
        user={user}
        sidebarExpanded={sidebarExpanded}
        setSidebarExpanded={setSidebarExpanded}
        isMobile={isMobile}
        showUserMenu={showUserMenu}
        setShowUserMenu={setShowUserMenu}
        currentView={currentView}
        setCurrentView={setCurrentView}
        chatSessions={chatSessions}
        setChatSessions={setChatSessions}
        activeChatId={activeChatId}
        setActiveChatId={setActiveChatId}
        setMessages={setMessages}
        showDeleteMenu={showDeleteMenu}
        setShowDeleteMenu={setShowDeleteMenu}
        showDeleteConfirm={showDeleteConfirm}
        setShowDeleteConfirm={setShowDeleteConfirm}
        setSelectedCategory={setSelectedCategory}
        onLogout={onLogout}
      />

      <div className="main-content">
        <div className="top-right-icons">
          <img src="/src/assets/logo/s7.png" alt="Notifications" className="top-icon" />
          <img src="/src/assets/logo/s8.png" alt="Settings" className="top-icon" />
        </div>

        <div className="chat-section">{renderCurrentView()}</div>
      </div>
    </div>
  );
}

export default LandingPage;