// ====================== SHOPIFY TYPES =========================

// Authentication Types
export interface ShopifyAuthState {
  isAuthenticated: boolean;
  userId: string | null;
  shopId: string | null;
  shopDomain: string | null;
  shopName: string | null;
  accessToken: string | null;
  connectedAt: string | null;
  loading: boolean;
  error: string | null;
}

export interface ShopifyAuthResponse {
  isAuthenticated: boolean;
  userId: string;
  shopId: string;
  shopDomain: string;
  shopName: string;
  connectedAt: string;
}

export interface ShopifyAuthPayload {
  shop: string;
  code?: string;
  state?: string;
  hmac?: string;
}

// Product Types
export interface ShopifyProduct {
  id: number;
  title: string;
  body_html: string | null;
  vendor: string;
  product_type: string;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  template_suffix: string | null;
  published_scope: string;
  tags: string;
  status: 'active' | 'archived' | 'draft';
  admin_graphql_api_id: string;
  variants: ShopifyProductVariant[];
  options: ShopifyProductOption[];
  images: ShopifyProductImage[];
  image: ShopifyProductImage | null;
}

export interface ShopifyProductVariant {
  id: number;
  product_id: number;
  title: string;
  price: string;
  position: number;
  inventory_policy: string;
  compare_at_price: string | null;
  option1: string | null;
  option2: string | null;
  option3: string | null;
  created_at: string;
  updated_at: string;
  taxable: boolean;
  barcode: string | null;
  fulfillment_service: string;
  grams: number;
  inventory_management: string | null;
  requires_shipping: boolean;
  sku: string | null;
  weight: number;
  weight_unit: string;
  inventory_item_id: number;
  inventory_quantity: number;
  old_inventory_quantity: number;
  admin_graphql_api_id: string;
  image_id: number | null;
}

export interface ShopifyProductOption {
  id: number;
  product_id: number;
  name: string;
  position: number;
  values: string[];
}

export interface ShopifyProductImage {
  id: number;
  alt: string | null;
  position: number;
  product_id: number;
  created_at: string;
  updated_at: string;
  admin_graphql_api_id: string;
  width: number;
  height: number;
  src: string;
  variant_ids: number[];
}

export interface ShopifyProductsState {
  products: ShopifyProduct[];
  currentProduct: ShopifyProduct | null;
  totalCount: number;
  loading: boolean;
  error: string | null;
  lastFetch: string | null;
  filters: {
    status?: string;
    product_type?: string;
    vendor?: string;
    search?: string;
  };
  pagination: {
    hasNext: boolean;
    hasPrevious: boolean;
    nextCursor: string | null;
    previousCursor: string | null;
  };
}

// Order Types
export interface ShopifyOrder {
  id: number;
  order_number: number;
  email: string | null;
  phone: string | null;
  created_at: string;
  updated_at: string;
  processed_at: string | null;
  closed_at: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
  financial_status: 'pending' | 'authorized' | 'partially_paid' | 'paid' | 'partially_refunded' | 'refunded' | 'voided';
  fulfillment_status: 'fulfilled' | 'null' | 'partial' | 'restocked';
  total_price: string;
  subtotal_price: string;
  total_tax: string;
  currency: string;
  customer: ShopifyCustomer | null;
  line_items: ShopifyLineItem[];
  shipping_address: ShopifyAddress | null;
  billing_address: ShopifyAddress | null;
  note: string | null;
  tags: string;
  gateway: string | null;
  test: boolean;
  confirmed: boolean;
  total_discounts: string;
  total_line_items_price: string;
  total_outstanding: string;
  total_price_usd: string;
  total_tax: string;
  total_weight: number;
  order_adjustments: any[];
  processing_method: string;
  reference: string | null;
  referring_site: string | null;
  source_identifier: string | null;
  source_url: string | null;
  checkout_token: string | null;
  cart_token: string | null;
  checkout_id: number | null;
  contact_email: string | null;
  order_status_url: string;
  presentment_currency: string;
  total_line_items_price_set: any;
  total_discounts_set: any;
  total_shipping_price_set: any;
  subtotal_price_set: any;
  total_price_set: any;
  total_tax_set: any;
  total_tip_received: string;
  admin_graphql_api_id: string;
  shipping_lines: any[];
  discount_applications: any[];
  fulfillments: any[];
  refunds: any[];
  payment_gateway_names: string[];
}

export interface ShopifyLineItem {
  id: number;
  variant_id: number;
  title: string;
  quantity: number;
  sku: string | null;
  variant_title: string | null;
  vendor: string | null;
  fulfillment_service: string;
  product_id: number;
  requires_shipping: boolean;
  taxable: boolean;
  gift_card: boolean;
  name: string;
  variant_inventory_management: string | null;
  properties: any[];
  product_exists: boolean;
  fulfillable_quantity: number;
  grams: number;
  price: string;
  total_discount: string;
  fulfillment_status: string | null;
  price_set: any;
  total_discount_set: any;
  discount_allocations: any[];
  duties: any[];
  admin_graphql_api_id: string;
  tax_lines: any[];
}

export interface ShopifyOrdersState {
  orders: ShopifyOrder[];
  currentOrder: ShopifyOrder | null;
  totalCount: number;
  loading: boolean;
  error: string | null;
  lastFetch: string | null;
  filters: {
    status?: string;
    financial_status?: string;
    fulfillment_status?: string;
    search?: string;
  };
  pagination: {
    hasNext: boolean;
    hasPrevious: boolean;
    nextCursor: string | null;
    previousCursor: string | null;
  };
}

// Customer Types
export interface ShopifyCustomer {
  id: number;
  email: string | null;
  phone: string | null;
  first_name: string | null;
  last_name: string | null;
  created_at: string;
  updated_at: string;
  orders_count: number;
  state: string;
  total_spent: string;
  last_order_id: number | null;
  note: string | null;
  verified_email: boolean;
  multipass_identifier: string | null;
  tax_exempt: boolean;
  tags: string;
  last_order_name: string | null;
  currency: string;
  phone: string | null;
  addresses: ShopifyAddress[];
  accepts_marketing: boolean;
  accepts_marketing_updated_at: string;
  marketing_opt_in_level: string | null;
  tax_exemptions: string[];
  admin_graphql_api_id: string;
  default_address: ShopifyAddress | null;
}

export interface ShopifyAddress {
  id: number;
  customer_id: number;
  first_name: string | null;
  last_name: string | null;
  company: string | null;
  address1: string | null;
  address2: string | null;
  city: string | null;
  province: string | null;
  country: string | null;
  zip: string | null;
  phone: string | null;
  name: string | null;
  province_code: string | null;
  country_code: string | null;
  country_name: string | null;
  default: boolean;
}

export interface ShopifyCustomersState {
  customers: ShopifyCustomer[];
  currentCustomer: ShopifyCustomer | null;
  totalCount: number;
  loading: boolean;
  error: string | null;
  lastFetch: string | null;
  filters: {
    search?: string;
    state?: string;
    accepts_marketing?: boolean;
  };
  pagination: {
    hasNext: boolean;
    hasPrevious: boolean;
    nextCursor: string | null;
    previousCursor: string | null;
  };
}

// Shop Info Types
export interface ShopifyShopInfo {
  id: number;
  name: string;
  email: string;
  domain: string;
  province: string;
  country: string;
  address1: string | null;
  zip: string | null;
  city: string | null;
  source: string | null;
  phone: string | null;
  latitude: number | null;
  longitude: number | null;
  primary_locale: string;
  address2: string | null;
  created_at: string;
  updated_at: string;
  country_code: string;
  country_name: string;
  currency: string;
  customer_email: string | null;
  timezone: string;
  iana_timezone: string;
  shop_owner: string;
  money_format: string;
  money_with_currency_format: string;
  weight_unit: string;
  province_code: string | null;
  taxes_included: boolean;
  auto_configure_tax_inclusivity: boolean | null;
  tax_shipping: boolean | null;
  county_taxes: boolean;
  plan_display_name: string;
  plan_name: string;
  has_discounts: boolean;
  has_gift_cards: boolean;
  myshopify_domain: string;
  google_apps_domain: string | null;
  google_apps_login_enabled: boolean | null;
  money_in_emails_format: string;
  money_with_currency_in_emails_format: string;
  eligible_for_payments: boolean;
  requires_extra_payments_agreement: boolean;
  password_enabled: boolean;
  has_storefront: boolean;
  eligible_for_card_reader_giveaway: boolean;
  finances: boolean;
  primary_location_id: number;
  cookie_consent_level: string;
  visitor_tracking_consent_preference: string;
  checkout_api_supported: boolean;
  multi_location_enabled: boolean;
  setup_required: boolean;
  pre_launch_enabled: boolean;
  enabled_presentment_currencies: string[];
}

// Dashboard Stats Types
export interface ShopifyDashboardStats {
  totalProducts: number;
  totalOrders: number;
  totalCustomers: number;
  totalRevenue: number;
  recentOrders: ShopifyOrder[];
  topProducts: Array<{
    product: ShopifyProduct;
    quantity: number;
    revenue: number;
  }>;
  orderStatusBreakdown: {
    pending: number;
    paid: number;
    fulfilled: number;
    cancelled: number;
  };
  revenueByMonth: Array<{
    month: string;
    revenue: number;
    orders: number;
  }>;
  lastSync: string;
}

// Loading States
export interface ShopifyLoadingState {
  auth: boolean;
  products: boolean;
  orders: boolean;
  customers: boolean;
  shopInfo: boolean;
  dashboard: boolean;
}

// Error Types
export interface ShopifyError {
  code: string;
  message: string;
  details?: any;
}

// API Response Types
export interface ShopifyApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface ShopifyPaginatedResponse<T> {
  data: T[];
  count: number;
  hasNext: boolean;
  hasPrevious: boolean;
  nextCursor?: string;
  previousCursor?: string;
}

// Webhook Types
export interface ShopifyWebhook {
  id: number;
  address: string;
  topic: string;
  created_at: string;
  updated_at: string;
  format: 'json' | 'xml';
  fields: string[];
  metafield_namespaces: string[];
  api_version: string;
  private_metafield_namespaces: string[];
}

// App Installation Types
export interface ShopifyAppInstallation {
  id: number;
  app_id: number;
  app_name: string;
  app_developer: string;
  app_version: string;
  app_plan: string;
  app_status: 'active' | 'inactive' | 'suspended';
  installed_at: string;
  updated_at: string;
  permissions: string[];
  scopes: string[];
}

// Analytics Types
export interface ShopifyAnalytics {
  totalSales: number;
  totalOrders: number;
  averageOrderValue: number;
  conversionRate: number;
  topSellingProducts: Array<{
    product: ShopifyProduct;
    sales: number;
    quantity: number;
  }>;
  salesByChannel: Array<{
    channel: string;
    sales: number;
    percentage: number;
  }>;
  customerAcquisition: {
    newCustomers: number;
    returningCustomers: number;
    customerLifetimeValue: number;
  };
  inventory: {
    totalProducts: number;
    lowStockProducts: number;
    outOfStockProducts: number;
  };
}

// Export all types
export type {
  ShopifyAuthState,
  ShopifyAuthResponse,
  ShopifyAuthPayload,
  ShopifyProduct,
  ShopifyProductVariant,
  ShopifyProductOption,
  ShopifyProductImage,
  ShopifyProductsState,
  ShopifyOrder,
  ShopifyLineItem,
  ShopifyOrdersState,
  ShopifyCustomer,
  ShopifyAddress,
  ShopifyCustomersState,
  ShopifyShopInfo,
  ShopifyDashboardStats,
  ShopifyLoadingState,
  ShopifyError,
  ShopifyApiResponse,
  ShopifyPaginatedResponse,
  ShopifyWebhook,
  ShopifyAppInstallation,
  ShopifyAnalytics,
};
