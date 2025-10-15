// ====================== FACEBOOK TYPES =========================

// Authentication Types
export interface FacebookAuthState {
  isAuthenticated: boolean;
  userId: string | null;
  pageId: string | null;
  pageName: string | null;
  userName: string | null;
  longLivedToken: string | null;
  pageAccessToken: string | null;
  connectedAt: string | null;
  loading: boolean;
  error: string | null;
}

export interface FacebookAuthResponse {
  isAuthenticated: boolean;
  userId: string;
  pageId: string;
  pageName: string;
  connectedAt: string;
}

export interface FacebookManualUserPayload {
  userId: string;
  pageAccessToken: string;
  pageId: string;
}

// Post Types
export interface FacebookPost {
  id: string;
  message: string;
  created_time: string;
  updated_time: string;
  permalink_url: string;
  full_picture?: string;
  picture?: string;
  link?: string;
  type: 'photo' | 'video' | 'link' | 'status';
  likes: {
    data: Array<{
      id: string;
      name: string;
    }>;
    summary: {
      total_count: number;
    };
  };
  comments: {
    data: Array<FacebookComment>;
    summary: {
      total_count: number;
    };
  };
  shares?: {
    count: number;
  };
  aiGenerated?: boolean;
  scheduledAt?: string;
}

export interface FacebookPostCreatePayload {
  message: string;
  imageUrl?: string;
  link?: string;
  scheduledAt?: string;
  aiGenerated?: boolean;
}

export interface FacebookPostUpdatePayload {
  message?: string;
  imageUrl?: string;
  link?: string;
}

export interface FacebookPostGeneratePayload {
  prompt: string;
  tone?: 'professional' | 'casual' | 'funny' | 'inspirational';
  length?: 'short' | 'medium' | 'long';
  includeHashtags?: boolean;
  includeCallToAction?: boolean;
}

export interface FacebookPostGenerateResponse {
  content: string;
  hashtags?: string[];
  callToAction?: string;
  suggestions?: string[];
}

// Comment Types
export interface FacebookComment {
  id: string;
  message: string;
  created_time: string;
  from: {
    id: string;
    name: string;
    picture?: {
      data: {
        url: string;
      };
    };
  };
  likes: {
    data: Array<{
      id: string;
      name: string;
    }>;
    summary: {
      total_count: number;
    };
  };
  replies?: {
    data: Array<FacebookComment>;
    summary: {
      total_count: number;
    };
  };
  can_like: boolean;
  can_comment: boolean;
  can_remove: boolean;
  can_hide: boolean;
  can_reply_privately: boolean;
  is_hidden: boolean;
  is_private: boolean;
}

export interface FacebookCommentCreatePayload {
  message: string;
}

export interface FacebookCommentReplyPayload {
  message: string;
}

export interface FacebookCommentGeneratePayload {
  postMessage: string;
  commentContext?: string;
  tone?: 'professional' | 'casual' | 'friendly' | 'supportive';
  length?: 'short' | 'medium' | 'long';
}

export interface FacebookCommentGenerateResponse {
  content: string;
  suggestions?: string[];
}

// User Types
export interface FacebookUser {
  id: string;
  name: string;
  email?: string;
  picture?: {
    data: {
      url: string;
    };
  };
  pageId: string;
  pageName: string;
  pageAccessToken: string;
  longLivedToken: string;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  permissions: Array<{
    permission: string;
    status: 'granted' | 'declined';
    grantedAt: string;
  }>;
}

export interface FacebookUserStats {
  totalPosts: number;
  totalComments: number;
  totalLikes: number;
  totalShares: number;
  engagementRate: number;
  reach: number;
  impressions: number;
  clicks: number;
  lastPostDate: string;
  averageEngagement: number;
  topPosts: Array<{
    postId: string;
    message: string;
    engagement: number;
    created_time: string;
  }>;
}

export interface FacebookUserActivity {
  date: string;
  posts: number;
  comments: number;
  likes: number;
  shares: number;
  reach: number;
  impressions: number;
}

export interface FacebookUserUpdatePayload {
  name?: string;
  email?: string;
  isActive?: boolean;
}

export interface FacebookPageDetails {
  id: string;
  name: string;
  category: string;
  about?: string;
  website?: string;
  phone?: string;
  email?: string;
  location?: {
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    zip?: string;
  };
  picture?: {
    data: {
      url: string;
    };
  };
  cover?: {
    source: string;
  };
  fan_count: number;
  talking_about_count: number;
  were_here_count: number;
  access_token: string;
}

export interface FacebookUserDetails {
  id: string;
  name: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  picture?: {
    data: {
      url: string;
    };
  };
  pages: FacebookPageDetails[];
}

// API Response Types
export interface FacebookApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface FacebookPaginationResponse<T = any> {
  data: T[];
  paging?: {
    cursors: {
      before: string;
      after: string;
    };
    next?: string;
    previous?: string;
  };
}

// Error Types
export interface FacebookError {
  message: string;
  type: string;
  code: number;
  error_subcode?: number;
  fbtrace_id?: string;
}

// Loading States
export interface FacebookLoadingState {
  auth: boolean;
  posts: boolean;
  comments: boolean;
  users: boolean;
  generate: boolean;
}

// Filter and Search Types
export interface FacebookPostFilters {
  type?: 'photo' | 'video' | 'link' | 'status';
  dateFrom?: string;
  dateTo?: string;
  hasImage?: boolean;
  hasLink?: boolean;
  aiGenerated?: boolean;
  minLikes?: number;
  minComments?: number;
  minShares?: number;
}

export interface FacebookCommentFilters {
  dateFrom?: string;
  dateTo?: string;
  hasReplies?: boolean;
  isHidden?: boolean;
  minLikes?: number;
  fromUser?: string;
}

export interface FacebookSearchParams {
  query: string;
  type: 'posts' | 'comments' | 'users';
  limit?: number;
  offset?: number;
  sortBy?: 'date' | 'engagement' | 'relevance';
  sortOrder?: 'asc' | 'desc';
}

// Analytics Types
export interface FacebookAnalytics {
  period: {
    start: string;
    end: string;
  };
  metrics: {
    posts: number;
    comments: number;
    likes: number;
    shares: number;
    reach: number;
    impressions: number;
    clicks: number;
    engagement: number;
  };
  trends: {
    posts: FacebookUserActivity[];
    engagement: FacebookUserActivity[];
    reach: FacebookUserActivity[];
  };
  topContent: {
    posts: Array<{
      id: string;
      message: string;
      engagement: number;
      reach: number;
      created_time: string;
    }>;
    comments: Array<{
      id: string;
      message: string;
      likes: number;
      replies: number;
      created_time: string;
    }>;
  };
}

// Webhook Types
export interface FacebookWebhookEvent {
  object: 'page';
  entry: Array<{
    id: string;
    time: number;
    changes: Array<{
      field: string;
      value: any;
    }>;
  }>;
}

// Rate Limiting Types
export interface FacebookRateLimit {
  call_count: number;
  total_time: number;
  total_cputime: number;
  type: string;
}

export interface FacebookRateLimitInfo {
  current_usage: number;
  limit: number;
  remaining: number;
  reset_time: string;
  window: string;
}
