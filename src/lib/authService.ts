import { AuthenticationResult, AccountInfo } from "@azure/msal-browser";
import { msalInstance, loginRequest } from "../config/msalConfig";
import { User, LoginResponse } from "../types";

class AuthService {
  async initialize(): Promise<void> {
    await msalInstance.initialize();
  }

  async loginWithMicrosoft(): Promise<LoginResponse> {
    try {
      const response: AuthenticationResult = await msalInstance.loginPopup(loginRequest);
      const account = response.account;
      const idTokenClaims = response.idTokenClaims as any;

      const userData = {
        username:
          idTokenClaims?.name || account?.name || account?.username?.split("@")[0] || "User",
        email:
          idTokenClaims?.email ||
          idTokenClaims?.preferred_username ||
          account?.username || "",
        accessToken: response.accessToken,
      };

      const API_URL =
        import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";
      const apiResponse = await fetch(`${API_URL}/api/user`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      });
      const dbUser = await apiResponse.json();

      return {
        success: true,
        user: {
          ...userData,
          id: dbUser._id,
          name: userData.username,
          firstName:
            idTokenClaims?.given_name || account?.name?.split(" ")[0] || "User",
          lastName:
            idTokenClaims?.family_name ||
            account?.name?.split(" ").slice(1).join(" ") ||
            "",
          provider: "microsoft",
          idToken: response.idToken,
        },
      };
    } catch (error: any) {
      console.error("Microsoft login failed:", error);
      return { success: false, error: error.message };
    }
  }

  getCurrentUser(): User | null {
    const accounts: AccountInfo[] = msalInstance.getAllAccounts();
    if (accounts.length > 0) {
      const account = accounts[0];
      const idTokenClaims = account.idTokenClaims as any;

      return {
        id: account.homeAccountId,
        name:
          idTokenClaims?.name || account?.name || account?.username?.split("@")[0] || "User",
        email:
          idTokenClaims?.email ||
          idTokenClaims?.preferred_username ||
          account?.username || "",
        firstName:
          idTokenClaims?.given_name || account?.name?.split(" ")[0] || "User",
        lastName:
          idTokenClaims?.family_name ||
          account?.name?.split(" ").slice(1).join(" ") ||
          "",
      };
    }
    return null;
  }

  async logout(): Promise<void> {
    const account = this.getCurrentUser();
    if (account) {
      await msalInstance.logoutPopup({ account: msalInstance.getAllAccounts()[0] });
    }
  }

  isAuthenticated(): boolean {
    const accounts = msalInstance.getAllAccounts();
    return accounts.length > 0;
  }
}

const authService = new AuthService();
export default authService;