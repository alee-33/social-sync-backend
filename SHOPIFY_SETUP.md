# Shopify Integration Setup Guide

## 🔧 **Environment Variables Required**

Add these to your `.env` file:

```bash
# Shopify Configuration
SHOPIFY_API_KEY=your-shopify-api-key
SHOPIFY_API_SECRET=your-shopify-api-secret
SHOPIFY_REDIRECT_URI=http://localhost:3000/api/v1/shopify/auth/callback
```

## 🚀 **How to Get Shopify API Credentials**

### **Step 1: Create Shopify Partner Account**
1. Go to [partners.shopify.com](https://partners.shopify.com)
2. Sign up for a Partner account
3. Verify your email

### **Step 2: Create a Shopify App**
1. In Partner Dashboard, click "Apps"
2. Click "Create app"
3. Choose "Public app" or "Custom app"
4. Fill in app details:
   - App name: "Social Sync"
   - App URL: `http://localhost:3000`
   - Allowed redirection URL: `http://localhost:3000/api/v1/shopify/auth/callback`

### **Step 3: Configure App Settings**
1. Go to "App setup" tab
2. Set up OAuth:
   - App URL: `http://localhost:3000`
   - Allowed redirection URL: `http://localhost:3000/api/v1/shopify/auth/callback`
3. Configure scopes (permissions):
   ```
   read_orders
   write_orders
   read_customers
   read_products
   read_shop
   read_fulfillments
   read_inventory
   ```

### **Step 4: Get API Credentials**
1. Go to "API credentials" tab
2. Copy:
   - API key (Client ID)
   - API secret key (Client Secret)
3. Add these to your `.env` file

## 🔐 **Authentication Flow**

### **OAuth Flow (Recommended)**
```bash
# 1. User clicks "Connect Shopify Store"
GET /api/v1/shopify/auth/initiate?shop=mystore

# 2. Redirect to Shopify for authorization
# User grants permissions

# 3. Shopify redirects back with code
GET /api/v1/shopify/auth/callback?code=xxx&state=xxx&shop=xxx&hmac=xxx

# 4. Exchange code for access token
# Store encrypted token in database
```

### **Direct Token Method (For Testing)**
```bash
# 1. Create custom app in Shopify admin
# 2. Generate access token
# 3. Use direct connection endpoint
POST /api/v1/shopify/stores/connect
{
  "shopDomain": "mystore.myshopify.com",
  "accessToken": "shpat_xxxxx"
}
```

## 📋 **Required Shopify Scopes**

Your app needs these permissions:

| Scope | Purpose | Required |
|-------|---------|----------|
| `read_orders` | Get order data | ✅ Yes |
| `write_orders` | Update order status | ✅ Yes |
| `read_customers` | Get customer info | ✅ Yes |
| `read_products` | Get product data | ✅ Yes |
| `read_shop` | Get store info | ✅ Yes |
| `read_fulfillments` | Get shipping info | ✅ Yes |
| `read_inventory` | Get stock levels | ✅ Yes |

## 🧪 **Testing with Development Store**

### **Create Development Store**
1. In Partner Dashboard, go to "Stores"
2. Click "Add store" > "Create development store"
3. Choose "Create a store to test and build"
4. Fill in store details
5. Use this store for testing

### **Test Data Available**
Development stores come with:
- Sample products
- Test orders
- Customer data
- Inventory data

## 🔄 **API Endpoints Available**

### **Authentication**
```bash
GET  /api/v1/shopify/auth/initiate?shop=mystore     # Start OAuth
GET  /api/v1/shopify/auth/callback                  # OAuth callback
GET  /api/v1/shopify/auth/stores                    # Get connected stores
DELETE /api/v1/shopify/auth/stores/:id              # Disconnect store
POST /api/v1/shopify/auth/stores/:id/test           # Test connection
```

### **Store Management**
```bash
POST /api/v1/shopify/stores/connect                 # Connect store (direct)
GET  /api/v1/shopify/stores                         # Get connected stores
DELETE /api/v1/shopify/stores/:id                   # Disconnect store
```

### **Order Management**
```bash
POST /api/v1/shopify/stores/:id/sync-orders         # Sync orders
GET  /api/v1/shopify/orders                         # Get orders
GET  /api/v1/shopify/orders/needing-attention       # Get urgent orders
```

### **Customer Support**
```bash
POST /api/v1/shopify/stores/:id/customer-queries    # Create query
GET  /api/v1/shopify/customer-queries               # Get queries
GET  /api/v1/shopify/customer-queries/needing-attention # Get urgent queries
```

### **AI Automation**
```bash
POST /api/v1/shopify/agents/process-query           # AI process query
POST /api/v1/shopify/agents/generate-content        # Generate content
POST /api/v1/shopify/agents/batch-process           # Batch process
```

### **Dashboard**
```bash
GET  /api/v1/shopify/dashboard/stats                # Get statistics
```

## 🚨 **Important Notes**

### **Rate Limits**
- **REST API**: 40 requests per app per store per minute
- **Shopify Plus**: 400 requests per minute
- **Storefront API**: No rate limits (but has complexity limits)

### **Security**
- Always validate HMAC signatures
- Store access tokens encrypted
- Use HTTPS in production
- Validate state parameter in OAuth

### **Webhooks (Optional)**
For real-time updates, you can set up webhooks:
- Order creation
- Order updates
- Customer creation
- Product updates

## 🎯 **Next Steps**

1. **Set up environment variables**
2. **Create Shopify Partner account**
3. **Create and configure your app**
4. **Test with development store**
5. **Implement frontend integration**
6. **Deploy to production**

## 📚 **Official Documentation**

- [Shopify Partner Dashboard](https://partners.shopify.com)
- [Shopify API Documentation](https://shopify.dev/api)
- [OAuth Documentation](https://shopify.dev/apps/auth/oauth)
- [Rate Limits](https://shopify.dev/api/usage/rate-limits)
