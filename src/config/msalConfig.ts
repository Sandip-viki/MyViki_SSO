import { PublicClientApplication, Configuration, PopupRequest } from "@azure/msal-browser";

// Validate required environment variables
if (!import.meta.env.VITE_AZURE_CLIENT_ID) {
  throw new Error('VITE_AZURE_CLIENT_ID is required in .env file');
}
if (!import.meta.env.VITE_AZURE_TENANT_ID) {
  throw new Error('VITE_AZURE_TENANT_ID is required in .env file');
}

export const msalConfig: Configuration = {
  auth: {
    clientId: import.meta.env.VITE_AZURE_CLIENT_ID!,
    authority: `https://login.microsoftonline.com/${import.meta.env.VITE_AZURE_TENANT_ID}`,
    redirectUri: import.meta.env.VITE_FRONTEND_URL || window.location.origin,
  },
  cache: {
    cacheLocation: "sessionStorage",
    storeAuthStateInCookie: false,
  },
};

export const loginRequest: PopupRequest = {
  scopes: ["User.Read", "profile", "email", "openid"],
};

export const msalInstance = new PublicClientApplication(msalConfig);