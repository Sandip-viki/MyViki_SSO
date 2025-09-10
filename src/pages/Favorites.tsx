import React, { useEffect, useMemo } from 'react';
import '../css/Favorites.css';
import newsCacheService from '../lib/newsCacheService';
import { NewsItem } from '../types';

interface FavoritesProps {
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  categoryNewsData: {[key: string]: NewsItem[]};
  setCategoryNewsData: (data: {[key: string]: NewsItem[]}) => void;
  wishlist: string[];
  toggleWishlist: (newsId: string) => void;
  bookmarkedNews: NewsItem[];
}

const Favorites: React.FC<FavoritesProps> = ({ 
  selectedCategory, 
  setSelectedCategory, 
  categoryNewsData, 
  setCategoryNewsData, 
  wishlist, 
  toggleWishlist, 
  bookmarkedNews 
}) => {
  const categories = useMemo(() => [
    'Technology and Digital Transformation',
    'Market & Economy Update',
    'Leadership & Governance',
    'Sustainability & ESG',
    'Workforce & Culture'
  ], []);

  useEffect(() => {
    const loadAllNews = async () => {
      const updates: {[key: string]: NewsItem[]} = {};
      for (const category of categories) {
        const newsData = await newsCacheService.getNews(category);
        updates[category] = newsData;
      }
      setCategoryNewsData(updates);
    };
    loadAllNews();
  }, [categories, setCategoryNewsData]);

  const getCategoryNews = (category: string): NewsItem[] => {
    return categoryNewsData[category] || [];
  };

  const getWishlistedNews = (): NewsItem[] => {
    return bookmarkedNews;
  };

  return (
    <div className="favorites-container">
      <h2 className="favorites-title">MY FAVORITE</h2>
      <div className="categories-container">
        {categories.map((category, index) => (
          <button 
            key={index} 
            className={`category-button ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>
      {!selectedCategory && (
        <>
          <h3 className="catch-up-title">Catch up on your favorites!!</h3>
          <div className="title-separator"></div>
        </>
      )}
      {selectedCategory && (
        <>
          <h3 className="catch-up-title">{selectedCategory}</h3>
          <div className="title-separator"></div>
        </>
      )}
      <div className="news-list">
        {!selectedCategory && getWishlistedNews().map((news, index) => (
          <div key={news.article_id || index} className="news-item" onClick={() => window.open(news.link, '_blank')}>
            <div className="news-content">
              <div className="news-text">
                <h4 className="news-title">{news.title}</h4>
                <p className="news-description">{news.description?.substring(0, 150)}...</p>
              </div>
              <div className="news-image-container">
                <button 
                  className={`wishlist-star ${wishlist.includes(news.article_id) ? 'active' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleWishlist(news.article_id);
                  }}
                >
                  ★
                </button>
                <img 
                  src={news.image_url || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjgwIiB2aWV3Qm94PSIwIDAgMTIwIDgwIiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8ZGVmcz4KPGxpbmVhckdyYWRpZW50IGlkPSJnIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj4KPHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iIzRhOTBlMiIgc3RvcC1vcGFjaXR5PSIwLjMiLz4KPHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjMmQzNzQ4IiBzdG9wLW9wYWNpdHk9IjAuNSIvPgo8L2xpbmVhckdyYWRpZW50Pgo8L2RlZnM+CjxyZWN0IHdpZHRoPSIxMjAiIGhlaWdodD0iODAiIGZpbGw9InVybCgjZykiIHJ4PSI4Ii8+CjxjaXJjbGUgY3g9IjYwIiBjeT0iMzAiIHI9IjEyIiBmaWxsPSIjNGE5MGUyIiBmaWxsLW9wYWNpdHk9IjAuNyIvPgo8cmVjdCB4PSI0MCIgeT0iNDgiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0IiByeD0iMiIgZmlsbD0iIzRhOTBlMiIgZmlsbC1vcGFjaXR5PSIwLjYiLz4KPHJlY3QgeD0iNDUiIHk9IjU2IiB3aWR0aD0iMzAiIGhlaWdodD0iMyIgcng9IjEuNSIgZmlsbD0iIzRhOTBlMiIgZmlsbC1vcGFjaXR5PSIwLjUiLz4KPC9zdmc+'} 
                  alt={news.title} 
                  className="news-image" 
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjgwIiB2aWV3Qm94PSIwIDAgMTIwIDgwIiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8ZGVmcz4KPGxpbmVhckdyYWRpZW50IGlkPSJnIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj4KPHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iIzRhOTBlMiIgc3RvcC1vcGFjaXR5PSIwLjMiLz4KPHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjMmQzNzQ4IiBzdG9wLW9wYWNpdHk9IjAuNSIvPgo8L2xpbmVhckdyYWRpZW50Pgo8L2RlZnM+CjxyZWN0IHdpZHRoPSIxMjAiIGhlaWdodD0iODAiIGZpbGw9InVybCgjZykiIHJ4PSI4Ii8+CjxjaXJjbGUgY3g9IjYwIiBjeT0iMzAiIHI9IjEyIiBmaWxsPSIjNGE5MGUyIiBmaWxsLW9wYWNpdHk9IjAuNyIvPgo8cmVjdCB4PSI0MCIgeT0iNDgiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0IiByeD0iMiIgZmlsbD0iIzRhOTBlMiIgZmlsbC1vcGFjaXR5PSIwLjYiLz4KPHJlY3QgeD0iNDUiIHk9IjU2IiB3aWR0aD0iMzAiIGhlaWdodD0iMyIgcng9IjEuNSIgZmlsbD0iIzRhOTBlMiIgZmlsbC1vcGFjaXR5PSIwLjUiLz4KPC9zdmc+';
                  }}
                />
              </div>
            </div>
            <div className="news-separator"></div>
          </div>
        ))}
        {selectedCategory && getCategoryNews(selectedCategory).map((news, index) => (
          <div key={news.article_id || index} className="news-item" onClick={() => window.open(news.link, '_blank')}>
            <div className="news-content">
              <div className="news-text">
                <h4 className="news-title">{news.title}</h4>
                <p className="news-description">{news.description?.substring(0, 150)}...</p>
              </div>
              <div className="news-image-container">
                <button 
                  className={`wishlist-star ${wishlist.includes(news.article_id) ? 'active' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleWishlist(news.article_id);
                  }}
                >
                  ★
                </button>
                <img 
                  src={news.image_url || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjgwIiB2aWV3Qm94PSIwIDAgMTIwIDgwIiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8ZGVmcz4KPGxpbmVhckdyYWRpZW50IGlkPSJnIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj4KPHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iIzRhOTBlMiIgc3RvcC1vcGFjaXR5PSIwLjMiLz4KPHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjMmQzNzQ4IiBzdG9wLW9wYWNpdHk9IjAuNSIvPgo8L2xpbmVhckdyYWRpZW50Pgo8L2RlZnM+CjxyZWN0IHdpZHRoPSIxMjAiIGhlaWdodD0iODAiIGZpbGw9InVybCgjZykiIHJ4PSI4Ii8+CjxjaXJjbGUgY3g9IjYwIiBjeT0iMzAiIHI9IjEyIiBmaWxsPSIjNGE5MGUyIiBmaWxsLW9wYWNpdHk9IjAuNyIvPgo8cmVjdCB4PSI0MCIgeT0iNDgiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0IiByeD0iMiIgZmlsbD0iIzRhOTBlMiIgZmlsbC1vcGFjaXR5PSIwLjYiLz4KPHJlY3QgeD0iNDUiIHk9IjU2IiB3aWR0aD0iMzAiIGhlaWdodD0iMyIgcng9IjEuNSIgZmlsbD0iIzRhOTBlMiIgZmlsbC1vcGFjaXR5PSIwLjUiLz4KPC9zdmc+'} 
                  alt={news.title} 
                  className="news-image" 
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjgwIiB2aWV3Qm94PSIwIDAgMTIwIDgwIiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgo8ZGVmcz4KPGxpbmVhckdyYWRpZW50IGlkPSJnIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj4KPHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iIzRhOTBlMiIgc3RvcC1vcGFjaXR5PSIwLjMiLz4KPHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjMmQzNzQ4IiBzdG9wLW9wYWNpdHk9IjAuNSIvPgo8L2xpbmVhckdyYWRpZW50Pgo8L2RlZnM+CjxyZWN0IHdpZHRoPSIxMjAiIGhlaWdodD0iODAiIGZpbGw9InVybCgjZykiIHJ4PSI4Ii8+CjxjaXJjbGUgY3g9IjYwIiBjeT0iMzAiIHI9IjEyIiBmaWxsPSIjNGE5MGUyIiBmaWxsLW9wYWNpdHk9IjAuNyIvPgo8cmVjdCB4PSI0MCIgeT0iNDgiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0IiByeD0iMiIgZmlsbD0iIzRhOTBlMiIgZmlsbC1vcGFjaXR5PSIwLjYiLz4KPHJlY3QgeD0iNDUiIHk9IjU2IiB3aWR0aD0iMzAiIGhlaWdodD0iMyIgcng9IjEuNSIgZmlsbD0iIzRhOTBlMiIgZmlsbC1vcGFjaXR5PSIwLjUiLz4KPC9zdmc+';
                  }}
                />
              </div>
            </div>
            <div className="news-separator"></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Favorites;