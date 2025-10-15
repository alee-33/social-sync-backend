// ====================== INSTAGRAM TYPES =========================

// Authentication Types
export interface InstagramAuthState {
  isAuthenticated: boolean;
  userId: string | null;
  instagramBusinessId: string | null;
  instagramUserId: string | null;
  username: string | null;
  name: string | null;
  authType: 'facebook_login' | 'business_login' | null;
  longLivedToken: string | null;
  pageAccessToken: string | null;
  instagramUserAccessToken: string | null;
  connectedAt: string | null;
  loading: boolean;
  error: string | null;
}

export interface InstagramAuthResponse {
  isAuthenticated: boolean;
  userId: string;
  instagramBusinessId?: string;
  instagramUserId?: string;
  username: string;
  name: string;
  authType: 'facebook_login' | 'business_login';
  connectedAt: string;
}

export interface InstagramBusinessAuthPayload {
  redirect_uri: string;
  state?: string;
}

export interface InstagramBusinessCallbackPayload {
  code: string;
  state?: string;
}

// Posts/Media Types
export interface InstagramMedia {
  id: string;
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM' | 'REELS';
  media_url: string;
  permalink: string;
  caption?: string;
  timestamp: string;
  username: string;
  like_count: number;
  comments_count: number;
  children?: {
    data: Array<{
      id: string;
      media_type: 'IMAGE' | 'VIDEO';
      media_url: string;
    }>;
  };
  thumbnail_url?: string;
  video_title?: string;
  is_comment_enabled: boolean;
  aiGenerated?: boolean;
  scheduledAt?: string;
}

export interface InstagramMediaCreatePayload {
  image_url?: string;
  video_url?: string;
  caption?: string;
  media_type: 'IMAGE' | 'VIDEO' | 'REELS';
  children?: string[]; // For carousel posts
  location_id?: string;
  user_tags?: Array<{
    username: string;
    x: number;
    y: number;
  }>;
  product_tags?: Array<{
    product_id: string;
    x: number;
    y: number;
  }>;
  aiGenerated?: boolean;
  scheduledAt?: string;
}

export interface InstagramCarouselPayload {
  media_items: Array<{
    media_type: 'IMAGE' | 'VIDEO';
    media_url: string;
    caption?: string;
  }>;
  caption?: string;
  location_id?: string;
}

export interface InstagramBatchPublishPayload {
  posts: Array<{
    type: 'image' | 'video' | 'reels' | 'carousel';
    data: InstagramMediaCreatePayload | InstagramCarouselPayload;
  }>;
}

export interface InstagramContainer {
  id: string;
  status: 'EXPIRED' | 'ERROR' | 'FINISHED' | 'IN_PROGRESS' | 'PUBLISHED';
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  created_time: string;
}

export interface InstagramContainerCreatePayload {
  image_url?: string;
  video_url?: string;
  caption?: string;
  media_type: 'IMAGE' | 'VIDEO';
  location_id?: string;
  user_tags?: Array<{
    username: string;
    x: number;
    y: number;
  }>;
  product_tags?: Array<{
    product_id: string;
    x: number;
    y: number;
  }>;
}

export interface InstagramCarouselContainerPayload {
  children: string[]; // Container IDs
  caption?: string;
  location_id?: string;
}

export interface InstagramVideoUploadPayload {
  file_path?: string;
  file_url?: string;
  file_size?: number;
}

// Messaging Types
export interface InstagramMessage {
  id: string;
  from: {
    id: string;
    username: string;
    name?: string;
    profile_picture_url?: string;
  };
  to: {
    data: Array<{
      id: string;
      username: string;
      name?: string;
    }>;
  };
  message: string;
  created_time: string;
  media?: {
    id: string;
    media_type: 'image' | 'video' | 'audio' | 'file';
    media_url: string;
    mime_type: string;
    file_size?: number;
  };
  quick_replies?: Array<{
    content_type: 'text' | 'user_phone_number' | 'user_email';
    title: string;
    payload: string;
  }>;
  call_to_actions?: Array<{
    type: 'web_url' | 'postback';
    title: string;
    url?: string;
    payload?: string;
  }>;
  is_read: boolean;
  is_sent: boolean;
}

export interface InstagramConversation {
  id: string;
  participants: {
    data: Array<{
      id: string;
      username: string;
      name?: string;
      profile_picture_url?: string;
    }>;
  };
  updated_time: string;
  unread_count: number;
  last_message?: InstagramMessage;
  can_reply: boolean;
  is_supported: boolean;
}

export interface InstagramTextMessagePayload {
  recipient_id: string;
  message_text: string;
}

export interface InstagramMediaMessagePayload {
  recipient_id: string;
  media_type: 'image' | 'video' | 'audio' | 'file';
  media_url: string;
  caption?: string;
}

export interface InstagramQuickReplyPayload {
  recipient_id: string;
  message_text: string;
  quick_replies: Array<{
    content_type: 'text' | 'user_phone_number' | 'user_email';
    title: string;
    payload: string;
  }>;
}

export interface InstagramIceBreakerPayload {
  recipient_id: string;
  question: string;
  call_to_actions: Array<{
    type: 'web_url' | 'postback';
    title: string;
    url?: string;
    payload?: string;
  }>;
}

export interface InstagramBulkMessagePayload {
  messages: Array<{
    type: 'text' | 'media' | 'quick_reply';
    recipient_id: string;
    message_text?: string;
    media_type?: 'image' | 'video' | 'audio' | 'file';
    media_url?: string;
    caption?: string;
    quick_replies?: Array<{
      content_type: 'text' | 'user_phone_number' | 'user_email';
      title: string;
      payload: string;
    }>;
  }>;
}

export interface InstagramUserProfile {
  id: string;
  username: string;
  name?: string;
  profile_picture_url?: string;
  biography?: string;
  website?: string;
  followers_count?: number;
  follows_count?: number;
  media_count?: number;
  is_verified?: boolean;
  is_private?: boolean;
  is_business?: boolean;
  business_category?: string;
  contact_phone_number?: string;
  contact_email?: string;
}

export interface InstagramIceBreakerSetup {
  questions: Array<{
    question: string;
    call_to_actions: Array<{
      type: 'web_url' | 'postback';
      title: string;
      url?: string;
      payload?: string;
    }>;
  }>;
}

export interface InstagramAutomatedFlow {
  id: string;
  name: string;
  trigger: 'keyword' | 'time' | 'user_action';
  conditions: any;
  actions: Array<{
    type: 'send_message' | 'add_tag' | 'remove_tag' | 'set_field';
    data: any;
  }>;
  is_active: boolean;
  created_time: string;
  updated_time: string;
}

// Comments Types
export interface InstagramComment {
  id: string;
  text: string;
  timestamp: string;
  from: {
    id: string;
    username: string;
    name?: string;
    profile_picture_url?: string;
  };
  like_count: number;
  replies?: {
    data: Array<InstagramComment>;
    paging?: {
      cursors: {
        before: string;
        after: string;
      };
    };
  };
  hidden: boolean;
  can_like: boolean;
  can_reply: boolean;
  can_hide: boolean;
  can_remove: boolean;
  can_reply_privately: boolean;
}

export interface InstagramCommentCreatePayload {
  message: string;
}

export interface InstagramCommentReplyPayload {
  message: string;
}

export interface InstagramPrivateReplyPayload {
  message: string;
}

export interface InstagramCommentBulkModeratePayload {
  operations: Array<{
    comment_id: string;
    action: 'hide' | 'unhide' | 'delete' | 'reply' | 'private_reply';
    message?: string;
  }>;
}

export interface InstagramCommentSearchParams {
  query: string;
  case_sensitive?: boolean;
  limit?: number;
  offset?: number;
}

export interface InstagramCommentAnalytics {
  media_id: string;
  period_days: number;
  total_comments: number;
  visible_comments: number;
  hidden_comments: number;
  total_replies: number;
  moderation_actions: {
    hidden: number;
    deleted: number;
    replied: number;
  };
  engagement_rate: number;
  top_commenters: Array<{
    user_id: string;
    username: string;
    comment_count: number;
  }>;
  sentiment_analysis?: {
    positive: number;
    negative: number;
    neutral: number;
  };
}

// User Types
export interface InstagramUser {
  id: string;
  username: string;
  name?: string;
  email?: string;
  biography?: string;
  website?: string;
  profile_picture_url?: string;
  followers_count: number;
  follows_count: number;
  media_count: number;
  is_verified: boolean;
  is_private: boolean;
  is_business: boolean;
  business_category?: string;
  contact_phone_number?: string;
  contact_email?: string;
  authType: 'facebook_login' | 'business_login';
  instagramBusinessId?: string;
  instagramUserId?: string;
  longLivedToken?: string;
  pageAccessToken?: string;
  instagramUserAccessToken?: string;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  permissions: Array<{
    permission: string;
    status: 'granted' | 'declined';
    grantedAt: string;
  }>;
  publishingStats: {
    dailyPublishedCount: number;
    lastPublishDate?: string;
    rateLimitResetDate?: string;
  };
  messagingStats: {
    totalConversations: number;
    unreadConversations: number;
    totalMessages: number;
    lastMessageDate?: string;
  };
}

export interface InstagramUserStats {
  totalMedia: number;
  totalComments: number;
  totalLikes: number;
  totalFollowers: number;
  totalFollowing: number;
  engagementRate: number;
  reach: number;
  impressions: number;
  profileViews: number;
  websiteClicks: number;
  emailContacts: number;
  phoneContacts: number;
  lastPostDate: string;
  averageEngagement: number;
  topMedia: Array<{
    mediaId: string;
    caption: string;
    engagement: number;
    created_time: string;
  }>;
  followerGrowth: Array<{
    date: string;
    followers: number;
    growth: number;
  }>;
  engagementTrends: Array<{
    date: string;
    likes: number;
    comments: number;
    shares: number;
  }>;
}

export interface InstagramUserActivity {
  date: string;
  media: number;
  comments: number;
  likes: number;
  followers: number;
  following: number;
  reach: number;
  impressions: number;
  profileViews: number;
  websiteClicks: number;
}

export interface InstagramUserInsights {
  period: {
    start: string;
    end: string;
  };
  metrics: {
    reach: number;
    impressions: number;
    profile_views: number;
    website_clicks: number;
    email_contacts: number;
    phone_contacts: number;
    text_message_contacts: number;
    get_directions_clicks: number;
  };
  demographics: {
    age_ranges: Array<{
      range: string;
      percentage: number;
    }>;
    genders: Array<{
      gender: string;
      percentage: number;
    }>;
    top_countries: Array<{
      country: string;
      percentage: number;
    }>;
    top_cities: Array<{
      city: string;
      percentage: number;
    }>;
  };
  activity: {
    online_followers: number;
    online_followers_percentage: number;
    most_active_hours: Array<{
      hour: number;
      percentage: number;
    }>;
    most_active_days: Array<{
      day: string;
      percentage: number;
    }>;
  };
}

export interface InstagramMediaInsights {
  media_id: string;
  period: {
    start: string;
    end: string;
  };
  metrics: {
    impressions: number;
    reach: number;
    engagement: number;
    saved: number;
    video_views?: number;
    video_completion_rate?: number;
  };
  breakdown: {
    impressions_by_source: Array<{
      source: string;
      count: number;
    }>;
    reach_by_source: Array<{
      source: string;
      count: number;
    }>;
    engagement_by_type: Array<{
      type: string;
      count: number;
    }>;
  };
}

export interface InstagramUserUpdatePayload {
  name?: string;
  email?: string;
  biography?: string;
  website?: string;
  contact_phone_number?: string;
  contact_email?: string;
  isActive?: boolean;
}

export interface InstagramFollowersInfo {
  followers: Array<{
    id: string;
    username: string;
    name?: string;
    profile_picture_url?: string;
    is_verified: boolean;
    is_private: boolean;
    is_business: boolean;
    followed_at: string;
  }>;
  total_count: number;
  paging?: {
    cursors: {
      before: string;
      after: string;
    };
    next?: string;
    previous?: string;
  };
}

// API Response Types
export interface InstagramApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface InstagramPaginationResponse<T = any> {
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
export interface InstagramError {
  message: string;
  type: string;
  code: number;
  error_subcode?: number;
  fbtrace_id?: string;
}

// Loading States
export interface InstagramLoadingState {
  auth: boolean;
  posts: boolean;
  messaging: boolean;
  comments: boolean;
  users: boolean;
  generate: boolean;
}

// Filter and Search Types
export interface InstagramMediaFilters {
  media_type?: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM' | 'REELS';
  dateFrom?: string;
  dateTo?: string;
  minLikes?: number;
  minComments?: number;
  hasCaption?: boolean;
  aiGenerated?: boolean;
}

export interface InstagramMessageFilters {
  dateFrom?: string;
  dateTo?: string;
  isRead?: boolean;
  hasMedia?: boolean;
  fromUser?: string;
  messageType?: 'text' | 'media' | 'quick_reply';
}

export interface InstagramCommentFilters {
  dateFrom?: string;
  dateTo?: string;
  hasReplies?: boolean;
  isHidden?: boolean;
  minLikes?: number;
  fromUser?: string;
}

export interface InstagramSearchParams {
  query: string;
  type: 'media' | 'comments' | 'users' | 'messages';
  limit?: number;
  offset?: number;
  sortBy?: 'date' | 'engagement' | 'relevance';
  sortOrder?: 'asc' | 'desc';
}

// Analytics Types
export interface InstagramAnalytics {
  period: {
    start: string;
    end: string;
  };
  metrics: {
    media: number;
    comments: number;
    likes: number;
    followers: number;
    reach: number;
    impressions: number;
    engagement: number;
    profile_views: number;
    website_clicks: number;
  };
  trends: {
    media: InstagramUserActivity[];
    engagement: InstagramUserActivity[];
    reach: InstagramUserActivity[];
    followers: InstagramUserActivity[];
  };
  topContent: {
    media: Array<{
      id: string;
      caption: string;
      engagement: number;
      reach: number;
      created_time: string;
    }>;
    comments: Array<{
      id: string;
      text: string;
      likes: number;
      replies: number;
      created_time: string;
    }>;
  };
  demographics: {
    age_ranges: Array<{
      range: string;
      percentage: number;
    }>;
    genders: Array<{
      gender: string;
      percentage: number;
    }>;
    top_countries: Array<{
      country: string;
      percentage: number;
    }>;
    top_cities: Array<{
      city: string;
      percentage: number;
    }>;
  };
}

// Webhook Types
export interface InstagramWebhookEvent {
  object: 'instagram';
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
export interface InstagramRateLimit {
  call_count: number;
  total_time: number;
  total_cputime: number;
  type: string;
}

export interface InstagramRateLimitInfo {
  current_usage: number;
  limit: number;
  remaining: number;
  reset_time: string;
  window: string;
}

// Messaging Analytics Types
export interface InstagramMessagingInsights {
  period: {
    start: string;
    end: string;
  };
  metrics: {
    total_conversations: number;
    total_messages: number;
    response_rate: number;
    average_response_time: number;
    unread_conversations: number;
    active_conversations: number;
  };
  trends: {
    conversations: Array<{
      date: string;
      count: number;
    }>;
    messages: Array<{
      date: string;
      count: number;
    }>;
    response_times: Array<{
      date: string;
      average_time: number;
    }>;
  };
  top_contacts: Array<{
    user_id: string;
    username: string;
    message_count: number;
    last_message_date: string;
  }>;
}

export interface InstagramConversationAnalytics {
  conversation_id: string;
  period: {
    start: string;
    end: string;
  };
  metrics: {
    total_messages: number;
    response_rate: number;
    average_response_time: number;
    first_response_time: number;
    resolution_time: number;
  };
  message_flow: Array<{
    timestamp: string;
    from: string;
    message_type: 'text' | 'media' | 'quick_reply';
    response_time?: number;
  }>;
  sentiment_analysis?: {
    positive: number;
    negative: number;
    neutral: number;
  };
}
