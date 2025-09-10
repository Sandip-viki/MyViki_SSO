import newsCacheService from './newsCacheService';
import { NewsItem } from '../types';

interface APITestResults {
  newsDataAPI: boolean;
  newsAPI: boolean;
}

export const clearNewsCache = (): void => {
  console.log('Clearing all news cache...');
  newsCacheService.clearAllCache();
  console.log('News cache cleared successfully');
};

export const getCacheStatus = () => {
  const status = newsCacheService.getCacheStatus();
  console.log('News Cache Status:', status);
  return status;
};

export const forceRefreshCategory = async (category: string): Promise<NewsItem[]> => {
  console.log(`Force refreshing news for category: ${category}`);
  
  const cacheKey = (newsCacheService as any).getCacheKey(category);
  const lastFetchKey = (newsCacheService as any).getLastFetchKey(category);
  localStorage.removeItem(cacheKey);
  localStorage.removeItem(lastFetchKey);
  
  try {
    const freshNews = await newsCacheService.getNews(category);
    console.log(`Force refresh complete for ${category}: ${freshNews.length} articles`);
    return freshNews;
  } catch (error) {
    console.error(`Force refresh failed for ${category}:`, error);
    throw error;
  }
};

export const testAPIConnectivity = async (): Promise<APITestResults> => {
  console.log('Testing API connectivity...');
  
  const testResults: APITestResults = {
    newsDataAPI: false,
    newsAPI: false
  };
  
  try {
    const response = await fetch(`https://newsdata.io/api/1/latest?apikey=${import.meta.env.VITE_NEWSDATA_API_KEY}&category=technology&language=en&size=1`);
    testResults.newsDataAPI = response.ok;
    console.log('NewsData API test:', response.ok ? 'SUCCESS' : 'FAILED', response.status);
  } catch (error: any) {
    console.log('NewsData API test: FAILED', error.message);
  }
  
  try {
    const response = await fetch(`https://newsapi.org/v2/top-headlines?category=technology&language=en&pageSize=1&apiKey=${import.meta.env.VITE_NEWSAPI_KEY}`);
    testResults.newsAPI = response.ok;
    console.log('NewsAPI test:', response.ok ? 'SUCCESS' : 'FAILED', response.status);
  } catch (error: any) {
    console.log('NewsAPI test: FAILED', error.message);
  }
  
  return testResults;
};

if (typeof window !== 'undefined') {
  (window as any).debugNews = {
    clearCache: clearNewsCache,
    getCacheStatus: getCacheStatus,
    forceRefresh: forceRefreshCategory,
    testAPI: testAPIConnectivity
  };
  
  console.log('News debug utilities available at window.debugNews');
  console.log('Available commands:');
  console.log('- window.debugNews.clearCache() - Clear all news cache');
  console.log('- window.debugNews.getCacheStatus() - Get cache status');
  console.log('- window.debugNews.forceRefresh(category) - Force refresh a category');
  console.log('- window.debugNews.testAPI() - Test API connectivity');
}