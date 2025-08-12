import axios from "axios";
import { platforms, oauth } from "../../../config/platforms.js";
import { connectDB } from "../../../config/database.js";
import { FacebookUser } from "../models/FacebookUser.js";

export class FacebookAuthService {
  constructor() {
    this.baseUrl = platforms.facebook.baseUrl;
    this.apiVersion = platforms.facebook.apiVersion;
    this.graphApiUrl = `${this.baseUrl}/${this.apiVersion}`;
  }

  // Step 1: Exchange code for short-lived access token
  async getShortLivedToken(code) {
    try {
      const url = `${this.graphApiUrl}/oauth/access_token`;
      const params = {
        client_id: oauth.clientId,
        client_secret: oauth.clientSecret,
        redirect_uri: oauth.facebookRedirectUri,
        code,
      };

      const { data } = await axios.get(url, { params });
      return data.access_token;
    } catch (error) {
      console.error(
        "Get short-lived token error:",
        error.response?.data || error.message
      );
      throw new Error("Failed to get short-lived token");
    }
  }

  // Step 2: Exchange for long-lived token
  async getLongLivedToken(shortLivedToken) {
    try {
      const url = `${this.graphApiUrl}/oauth/access_token`;
      const params = {
        grant_type: "fb_exchange_token",
        client_id: oauth.clientId,
        client_secret: oauth.clientSecret,
        fb_exchange_token: shortLivedToken,
      };

      const { data } = await axios.get(url, { params });
      return data.access_token;
    } catch (error) {
      console.error(
        "Get long-lived token error:",
        error.response?.data || error.message
      );
      throw new Error("Failed to get long-lived token");
    }
  }

  // Step 3: Get user's Facebook Pages
  async getUserPages(longLivedToken) {
    try {
      const url = `${this.graphApiUrl}/me/accounts`;
      const params = { access_token: longLivedToken };

      const { data } = await axios.get(url, { params });
      return data.data; // array of pages { id, name, access_token }
    } catch (error) {
      console.error(
        "Get user pages error:",
        error.response?.data || error.message
      );
      throw new Error("Failed to get user pages");
    }
  }
  // Get real Facebook user info using /me
  async getMe(accessToken) {
    try {
      const url = `${this.graphApiUrl}/me`;
      const params = { access_token: accessToken, fields: "id,name,email" };
      const { data } = await axios.get(url, { params });
      return data;
    } catch (error) {
      console.error("Get /me error:", error.response?.data || error.message);
      throw new Error("Failed to get Facebook user info");
    }
  }
  // Step 4: Store user authentication data
  async storeUserAuth({
    userId,
    longLivedToken,
    pageAccessToken,
    pageId,
    pageName,
  }) {
    try {
      await connectDB();

      const userData = {
        userId,
        longLivedToken,
        pageAccessToken,
        pageId,
        pageName,
        updatedAt: new Date(),
      };

      const user = await FacebookUser.findOneAndUpdate({ userId }, userData, {
        upsert: true,
        new: true,
      });

      return user;
    } catch (error) {
      console.error("Store user auth error:", error);
      throw new Error("Failed to store user authentication");
    }
  }

  // Get stored user authentication
  async getUserAuth(userId) {
    try {
      await connectDB();
      const user = await FacebookUser.findActiveUser(userId);

      if (!user) {
        throw new Error("User not found or not authenticated");
      }

      return user;
    } catch (error) {
      console.error("Get user auth error:", error);
      throw error;
    }
  }

  // Generate OAuth URL
  generateAuthUrl(userId) {
    const state = userId ? `userId=${userId}` : "";
    const scope = platforms.facebook.scopes.join(",");
    const dialogBaseUrl = "https://www.facebook.com";
    return (
      `${dialogBaseUrl}/${this.apiVersion}/dialog/oauth?` +
      `client_id=${oauth.clientId}&` +
      `redirect_uri=${encodeURIComponent(oauth.facebookRedirectUri)}&` +
      `scope=${scope}&` +
      `response_type=code${state ? `&state=${encodeURIComponent(state)}` : ""}`
    );
  }

  // Manual user creation
  async createManualUser({ userId, pageAccessToken, pageId }) {
    try {
      await connectDB();

      const userData = {
        userId,
        pageAccessToken,
        pageId,
        longLivedToken: pageAccessToken, // In manual creation, assume the token is long-lived
        updatedAt: new Date(),
      };

      const user = await FacebookUser.findOneAndUpdate({ userId }, userData, {
        upsert: true,
        new: true,
      });

      return user;
    } catch (error) {
      console.error("Create manual user error:", error);
      throw new Error("Failed to create manual user");
    }
  }
}

export const facebookAuthService = new FacebookAuthService();
export default facebookAuthService;
