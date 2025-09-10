declare global {
  interface Window {
    cacheDebug: any;
    debugNews: any;
    forceRefreshNews: () => void;
  }
}

export {};