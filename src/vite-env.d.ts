/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AZURE_CLIENT_ID: string;
  readonly VITE_AZURE_TENANT_ID: string;
  readonly VITE_FRONTEND_URL: string;
  readonly VITE_BACKEND_URL: string;
  readonly VITE_NEWSDATA_API_KEY: string;
  readonly VITE_NEWSAPI_KEY: string;
  readonly VITE_FINNHUB_API_KEY: string;
  readonly VITE_CHAT_API_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}