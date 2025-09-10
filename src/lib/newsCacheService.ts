import { NewsItem } from '../types';

interface CacheObject {
  data: NewsItem[];
  timestamp: number;
}

interface CategoryMap {
  [key: string]: string;
}

interface CacheStatus {
  [category: string]: {
    hasCachedData: boolean;
    cachedItemsCount: number;
    lastFetch: string | null;
    canFetchAPI: boolean;
    cacheValid: boolean;
  };
}

class NewsCacheService {
  private CACHE_DURATION: number;
  private API_INTERVAL: number;
  private CACHE_PREFIX: string;
  private LAST_FETCH_PREFIX: string;
  private GLOBAL_FETCH_KEY: string;

  constructor() {
    this.CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours
    this.API_INTERVAL = 20 * 60 * 1000; // 20 minutes
    this.CACHE_PREFIX = 'news_cache_';
    this.LAST_FETCH_PREFIX = 'last_fetch_';
    this.GLOBAL_FETCH_KEY = 'global_last_fetch';
    
    this.cleanExpiredCache();
    this.startPeriodicFetch();
  }

  getCacheKey(category: string): string {
    return `${this.CACHE_PREFIX}${category}`;
  }

  getLastFetchKey(category: string): string {
    return `${this.LAST_FETCH_PREFIX}${category}`;
  }

  isCacheValid(category: string): boolean {
    const cacheKey = this.getCacheKey(category);
    const cachedData = localStorage.getItem(cacheKey);
    
    if (!cachedData) return false;
    
    try {
      const parsed: CacheObject = JSON.parse(cachedData);
      const now = Date.now();
      return !!(parsed.timestamp && (now - parsed.timestamp) < this.CACHE_DURATION);
    } catch (error) {
      console.error('Error parsing cached data:', error);
      localStorage.removeItem(cacheKey);
      return false;
    }
  }

  canFetchFromAPI(category: string): boolean {
    const lastFetchKey = this.getLastFetchKey(category);
    const lastFetch = localStorage.getItem(lastFetchKey);
    
    if (!lastFetch) return true;
    
    const now = Date.now();
    return (now - parseInt(lastFetch)) >= this.API_INTERVAL;
  }

  getCachedNews(category: string): NewsItem[] | null {
    if (!this.isCacheValid(category)) return null;
    
    const cacheKey = this.getCacheKey(category);
    const cachedData = localStorage.getItem(cacheKey);
    
    try {
      const parsed: CacheObject = JSON.parse(cachedData!);
      return parsed.data || [];
    } catch (error) {
      console.error('Error parsing cached news:', error);
      localStorage.removeItem(cacheKey);
      return null;
    }
  }

  cacheNews(category: string, newsData: NewsItem[]): void {
    const cacheKey = this.getCacheKey(category);
    const lastFetchKey = this.getLastFetchKey(category);
    const now = Date.now();
    
    const cacheObject: CacheObject = {
      data: newsData,
      timestamp: now
    };
    
    try {
      localStorage.setItem(cacheKey, JSON.stringify(cacheObject));
      localStorage.setItem(lastFetchKey, now.toString());
    } catch (error) {
      console.error('Error caching news data:', error);
    }
  }

  async fetchNewsFromAPI(category: string, apiKey: string): Promise<NewsItem[]> {
    const categoryMap: CategoryMap = {
      'Technology and Digital Transformation': 'technology',
      'Market & Economy Update': 'business', 
      'Leadership & Governance': 'politics',
      'Sustainability & ESG': 'environment',
      'Workforce & Culture': 'health'
    };

    const apiCategory = categoryMap[category] || 'technology';
    let combinedResults: NewsItem[] = [];
    
    if (category === 'Market & Economy Update') {
      // NewsData API
      try {
        const newsDataResponse = await fetch(
          `https://newsdata.io/api/1/latest?apikey=${apiKey}&category=${apiCategory}&language=en&size=50`
        );
        if (newsDataResponse.ok) {
          const data = await newsDataResponse.json();
          if (data.results) combinedResults = [...combinedResults, ...data.results];
        }
      } catch (error) {
        console.error('NewsData API failed:', error);
      }

      // NewsAPI
      try {
        const newsApiResponse = await fetch(
          `https://newsapi.org/v2/top-headlines?category=${apiCategory}&language=en&pageSize=100&apiKey=${import.meta.env.VITE_NEWSAPI_KEY}`
        );
        if (newsApiResponse.ok) {
          const data = await newsApiResponse.json();
          if (data.articles) {
            const newsApiResults = data.articles.map((article: any) => ({
              article_id: article.url || `newsapi_${Date.now()}_${Math.random()}`,
              title: article.title,
              description: article.description,
              link: article.url,
              image_url: article.urlToImage,
              pubDate: article.publishedAt || new Date().toISOString(),
              source_id: article.source?.id || 'newsapi'
            }));
            combinedResults = [...combinedResults, ...newsApiResults];
          }
        }
      } catch (error) {
        console.error('NewsAPI failed:', error);
      }

      // Finnhub API
      try {
        const finnhubResponse = await fetch(
          `https://finnhub.io/api/v1/news?category=general&token=${import.meta.env.VITE_FINNHUB_API_KEY}`
        );
        if (finnhubResponse.ok) {
          const data = await finnhubResponse.json();
          if (Array.isArray(data)) {
            const finnhubResults = data.map((article: any) => ({
              article_id: article.id || article.url || `finnhub_${Date.now()}_${Math.random()}`,
              title: article.headline,
              description: article.summary,
              link: article.url,
              image_url: article.image,
              pubDate: new Date(article.datetime * 1000).toISOString(),
              source_id: 'finnhub'
            }));
            combinedResults = [...combinedResults, ...finnhubResults];
          }
        }
      } catch (error) {
        console.error('Finnhub API failed:', error);
      }
    } else {
      // Other categories use existing APIs
      try {
        const newsDataResponse = await fetch(
          `https://newsdata.io/api/1/latest?apikey=${apiKey}&category=${apiCategory}&language=en&size=50`
        );
        if (newsDataResponse.ok) {
          const data = await newsDataResponse.json();
          if (data.results) combinedResults = [...combinedResults, ...data.results];
        }
      } catch (error) {
        console.error('NewsData API failed:', error);
      }

      try {
        const newsApiResponse = await fetch(
          `https://newsapi.org/v2/top-headlines?category=${apiCategory}&language=en&pageSize=100&apiKey=${import.meta.env.VITE_NEWSAPI_KEY}`
        );
        if (newsApiResponse.ok) {
          const data = await newsApiResponse.json();
          if (data.articles) {
            const newsApiResults = data.articles.map((article: any) => ({
              article_id: article.url || `newsapi_${Date.now()}_${Math.random()}`,
              title: article.title,
              description: article.description,
              link: article.url,
              image_url: article.urlToImage,
              pubDate: article.publishedAt || new Date().toISOString(),
              source_id: article.source?.id || 'newsapi'
            }));
            combinedResults = [...combinedResults, ...newsApiResults];
          }
        }
      } catch (error) {
        console.error('NewsAPI failed:', error);
      }
    }

    // Special handling for Sustainability & ESG - search multiple keywords
    if (category === 'Sustainability & ESG' && combinedResults.length < 10) {
      const keywords = ['sustainability', 'climate', 'renewable', 'ESG', 'green energy'];
      for (const keyword of keywords) {
        try {
          const searchResponse = await fetch(
            `https://newsapi.org/v2/everything?q=${keyword}&language=en&pageSize=20&sortBy=publishedAt&apiKey=${import.meta.env.VITE_NEWSAPI_KEY}`
          );
          if (searchResponse.ok) {
            const data = await searchResponse.json();
            if (data.articles) {
              const searchResults = data.articles.map((article: any) => ({
                article_id: article.url || `search_${keyword}_${Date.now()}_${Math.random()}`,
                title: article.title,
                description: article.description,
                link: article.url,
                image_url: article.urlToImage,
                pubDate: article.publishedAt || new Date().toISOString(),
                source_id: article.source?.id || 'search'
              }));
              combinedResults = [...combinedResults, ...searchResults];
            }
          }
        } catch (error) {
          console.error(`Search failed for ${keyword}:`, error);
        }
      }
    }

    const uniqueNews = combinedResults.filter((news, index, self) => 
      news.title && news.description && 
      index === self.findIndex(n => n.article_id === news.article_id || n.title === news.title)
    );
    
    return uniqueNews;
  }

  getSampleNews(category: string): NewsItem[] {
    const samples: {[key: string]: NewsItem[]} = {
      'Technology and Digital Transformation': Array(10).fill(null).map((_, i) => ({
        article_id: `tech_${i}_${Date.now()}`,
        title: `AI Revolution ${i + 1}: Transforming Business Operations`,
        description: 'Companies worldwide are adopting AI technologies to streamline operations and drive innovation.',
        link: '#',
        image_url: 'https://via.placeholder.com/120x80/4a90e2/ffffff?text=Tech+News',
        pubDate: new Date().toISOString(),
        source_id: 'sample'
      })),
      'Market & Economy Update': Array(10).fill(null).map((_, i) => ({
        article_id: `market_${i}_${Date.now()}`,
        title: `Market Update ${i + 1}: Economic Growth Indicators`,
        description: 'Financial analysts predict continued economic expansion driven by innovation.',
        link: '#',
        image_url: 'https://via.placeholder.com/120x80/2d7d32/ffffff?text=Market+News',
        pubDate: new Date().toISOString(),
        source_id: 'sample'
      })),
      'Leadership & Governance': Array(10).fill(null).map((_, i) => ({
        article_id: `leadership_${i}_${Date.now()}`,
        title: `Leadership ${i + 1}: Modern Management Strategies`,
        description: 'Effective leadership strategies for managing distributed teams.',
        link: '#',
        image_url: 'https://via.placeholder.com/120x80/7b1fa2/ffffff?text=Leadership',
        pubDate: new Date().toISOString(),
        source_id: 'sample'
      })),
      'Sustainability & ESG': Array(10).fill(null).map((_, i) => ({
        article_id: `esg_${i}_${Date.now()}`,
        title: `ESG ${i + 1}: Sustainable Business Practices`,
        description: 'Companies integrating environmental and social governance factors.',
        link: '#',
        image_url: 'https://via.placeholder.com/120x80/388e3c/ffffff?text=ESG+News',
        pubDate: new Date().toISOString(),
        source_id: 'sample'
      })),
      'Workforce & Culture': Array(10).fill(null).map((_, i) => ({
        article_id: `workforce_${i}_${Date.now()}`,
        title: `Workforce ${i + 1}: Building Inclusive Cultures`,
        description: 'Organizations prioritizing diversity and inclusion initiatives.',
        link: '#',
        image_url: 'https://via.placeholder.com/120x80/f57c00/ffffff?text=Culture',
        pubDate: new Date().toISOString(),
        source_id: 'sample'
      }))
    };
    return samples[category] || [];
  }

  async getNews(category: string): Promise<NewsItem[]> {
    const cachedNews = this.getCachedNews(category);
    if (cachedNews && cachedNews.length > 0) {
      return cachedNews;
    }

    try {
      const freshNews = await this.fetchNewsFromAPI(category, import.meta.env.VITE_NEWSDATA_API_KEY!);
      if (freshNews && freshNews.length > 0) {
        this.cacheNews(category, freshNews);
        return freshNews;
      }
    } catch (error) {
      console.error('API fetch failed:', error);
    }

    const sampleNews = this.getSampleNews(category);
    this.cacheNews(category, sampleNews);
    return sampleNews;
  }

  async forceRefreshAllNews(): Promise<void> {
    const categories = [
      'Technology and Digital Transformation',
      'Market & Economy Update', 
      'Leadership & Governance',
      'Sustainability & ESG',
      'Workforce & Culture'
    ];

    console.log('Force refreshing all news categories...');
    for (const category of categories) {
      try {
        const freshNews = await this.fetchNewsFromAPI(category, import.meta.env.VITE_NEWSDATA_API_KEY!);
        if (freshNews && freshNews.length > 0) {
          this.cacheNews(category, freshNews);
          console.log(`Refreshed ${category}: ${freshNews.length} articles`);
        }
      } catch (error) {
        console.error(`Force refresh failed for ${category}:`, error);
      }
    }
    localStorage.setItem(this.GLOBAL_FETCH_KEY, Date.now().toString());
    console.log('All categories refreshed successfully');
  }

  startPeriodicFetch(): void {
    const fetchAllNews = async () => {
      const categories = [
        'Technology and Digital Transformation',
        'Market & Economy Update', 
        'Leadership & Governance',
        'Sustainability & ESG',
        'Workforce & Culture'
      ];

      for (const category of categories) {
        try {
          const freshNews = await this.fetchNewsFromAPI(category, import.meta.env.VITE_NEWSDATA_API_KEY!);
          if (freshNews && freshNews.length > 0) {
            this.cacheNews(category, freshNews);
          }
        } catch (error) {
          console.error(`Periodic fetch failed for ${category}:`, error);
        }
      }
      localStorage.setItem(this.GLOBAL_FETCH_KEY, Date.now().toString());
    };

    this.forceRefreshAllNews();
    setInterval(fetchAllNews, this.API_INTERVAL);
  }

  cleanExpiredCache(): void {
    const now = Date.now();
    const keysToRemove: string[] = [];
    
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      
      if (key && key.startsWith(this.CACHE_PREFIX)) {
        try {
          const data = localStorage.getItem(key);
          const parsed: CacheObject = JSON.parse(data!);
          
          if (parsed.timestamp && (now - parsed.timestamp) >= this.CACHE_DURATION) {
            keysToRemove.push(key);
            const category = key.replace(this.CACHE_PREFIX, '');
            keysToRemove.push(this.getLastFetchKey(category));
          }
        } catch (error) {
          keysToRemove.push(key);
        }
      }
    }
    
    keysToRemove.forEach(key => localStorage.removeItem(key));
    
    if (keysToRemove.length > 0) {
      console.log(`Cleaned ${keysToRemove.length} expired cache entries`);
    }
  }

  clearAllCache(): void {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && (key.startsWith(this.CACHE_PREFIX) || key.startsWith(this.LAST_FETCH_PREFIX) || key === this.GLOBAL_FETCH_KEY)) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(key => localStorage.removeItem(key));
  }

  getCacheStatus(): CacheStatus {
    const categories = [
      'Technology and Digital Transformation',
      'Market & Economy Update',
      'Leadership & Governance',
      'Sustainability & ESG',
      'Workforce & Culture'
    ];
    
    const status: CacheStatus = {};
    
    categories.forEach(category => {
      const cached = this.getCachedNews(category);
      const lastFetch = localStorage.getItem(this.getLastFetchKey(category));
      
      status[category] = {
        hasCachedData: !!cached,
        cachedItemsCount: cached ? cached.length : 0,
        lastFetch: lastFetch ? new Date(parseInt(lastFetch)).toISOString() : null,
        canFetchAPI: this.canFetchFromAPI(category),
        cacheValid: this.isCacheValid(category)
      };
    });
    
    return status;
  }
}

const newsCacheService = new NewsCacheService();

if (typeof window !== 'undefined') {
  (window as any).forceRefreshNews = () => newsCacheService.forceRefreshAllNews();
}

export default newsCacheService;