# Shopify Module - Redux Integration

## 🎯 Overview

This Shopify module provides a complete Redux integration for your e-commerce and social media management platform. It includes comprehensive state management, API integration, and TypeScript support for all Shopify operations including authentication, products, orders, and customer management.

## 📁 Structure

```
redux_store/shopify/
├── shopifyAuth.slice.ts          # Authentication state management
├── shopifyAuth.thunk.ts          # Authentication API calls
├── shopifyProducts.slice.ts      # Products state management
├── shopifyProducts.thunk.ts      # Products API calls
├── shopifyOrders.slice.ts        # Orders state management
├── shopifyOrders.thunk.ts        # Orders API calls
├── shopifyCustomers.slice.ts     # Customers state management
├── shopifyCustomers.thunk.ts     # Customers API calls
├── shopify.hooks.ts              # Custom hooks for easy access
├── index.ts                      # Module exports
└── README.md                     # This documentation
```

## 🚀 Features

### ✅ **Complete Shopify API Coverage**
- **Authentication**: OAuth 2.0 flow with secure token management
- **Products Management**: Full CRUD operations, variants, images, analytics
- **Orders Management**: Order processing, fulfillment, refunds, analytics
- **Customer Management**: Customer profiles, addresses, order history, analytics

### ✅ **Production-Grade Features**
- **TypeScript Support**: Full type safety with comprehensive interfaces
- **Error Handling**: Robust error management with user-friendly messages
- **Loading States**: Granular loading states for better UX
- **Optimistic Updates**: Immediate UI updates with rollback on failure
- **Pagination Support**: Built-in pagination for large datasets
- **Filtering & Search**: Advanced filtering and search capabilities
- **Bulk Operations**: Efficient bulk update operations
- **Real-time Sync**: Automatic data synchronization

### ✅ **Developer Experience**
- **Custom Hooks**: Easy-to-use hooks for all operations
- **Redux DevTools**: Full Redux DevTools integration
- **Comprehensive Types**: Complete TypeScript definitions
- **Modular Design**: Clean separation of concerns
- **Consistent API**: Uniform API patterns across all modules

## 🔧 Installation & Setup

### 1. **Import the Module**

```typescript
// In your root reducer
import { shopifyAuthReducer, shopifyProductsReducer, shopifyOrdersReducer, shopifyCustomersReducer } from './redux_store/shopify';

export const rootReducer = combineReducers({
  // ... other reducers
  shopifyAuth: shopifyAuthReducer,
  shopifyProducts: shopifyProductsReducer,
  shopifyOrders: shopifyOrdersReducer,
  shopifyCustomers: shopifyCustomersReducer,
});
```

### 2. **Configure API Routes**

```typescript
// In your API routes configuration
export const SHOPIFY_API = {
  AUTH: {
    INIT: '/api/v1/shopify/auth/initiate',
    CALLBACK: '/api/v1/shopify/auth/callback',
    STATUS: '/api/v1/shopify/auth/status',
    REFRESH: '/api/v1/shopify/auth/refresh',
    DISCONNECT: '/api/v1/shopify/auth/disconnect',
    TEST: '/api/v1/shopify/auth/test',
    STORES: '/api/v1/shopify/auth/stores',
    SWITCH: '/api/v1/shopify/auth/switch',
  },
  PRODUCTS: {
    LIST: '/api/v1/shopify/products',
    CREATE: '/api/v1/shopify/products',
    UPDATE: '/api/v1/shopify/products',
    DELETE: '/api/v1/shopify/products',
    SEARCH: '/api/v1/shopify/products/search',
    BULK_UPDATE: '/api/v1/shopify/products/bulk-update',
    ANALYTICS: '/api/v1/shopify/products/analytics',
  },
  ORDERS: {
    LIST: '/api/v1/shopify/orders',
    UPDATE: '/api/v1/shopify/orders',
    CANCEL: '/api/v1/shopify/orders',
    FULFILL: '/api/v1/shopify/orders',
    REFUND: '/api/v1/shopify/orders',
    SEARCH: '/api/v1/shopify/orders/search',
    BULK_UPDATE: '/api/v1/shopify/orders/bulk-update',
    ANALYTICS: '/api/v1/shopify/orders/analytics',
  },
  CUSTOMERS: {
    LIST: '/api/v1/shopify/customers',
    CREATE: '/api/v1/shopify/customers',
    UPDATE: '/api/v1/shopify/customers',
    DELETE: '/api/v1/shopify/customers',
    SEARCH: '/api/v1/shopify/customers/search',
    BULK_UPDATE: '/api/v1/shopify/customers/bulk-update',
    ANALYTICS: '/api/v1/shopify/customers/analytics',
  },
  SHOP: {
    INFO: '/api/v1/shopify/shop/info',
  },
};
```

## 📖 Usage Examples

### 🔐 **Authentication**

```typescript
import { useShopifyAuth } from './redux_store/shopify';

function ShopifyAuthComponent() {
  const {
    isAuthenticated,
    shopName,
    shopDomain,
    loading,
    error,
    initAuth,
    handleCallback,
    getAuthStatus,
    disconnectStore,
  } = useShopifyAuth();

  const handleConnect = async () => {
    try {
      await initAuth('mystore', 'user123');
      // User will be redirected to Shopify OAuth
    } catch (error) {
      console.error('Auth failed:', error);
    }
  };

  const handleDisconnect = async () => {
    try {
      await disconnectStore('shop123', 'user123');
    } catch (error) {
      console.error('Disconnect failed:', error);
    }
  };

  return (
    <div>
      {isAuthenticated ? (
        <div>
          <h3>Connected to {shopName}</h3>
          <p>Domain: {shopDomain}</p>
          <button onClick={handleDisconnect}>Disconnect</button>
        </div>
      ) : (
        <button onClick={handleConnect} disabled={loading}>
          {loading ? 'Connecting...' : 'Connect Shopify Store'}
        </button>
      )}
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
    </div>
  );
}
```

### 📦 **Products Management**

```typescript
import { useShopifyProducts } from './redux_store/shopify';

function ProductsComponent() {
  const {
    products,
    currentProduct,
    loading,
    error,
    getProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    searchProducts,
    setCurrentProduct,
  } = useShopifyProducts();

  useEffect(() => {
    // Load products when component mounts
    getProducts({
      shopId: 'shop123',
      limit: 50,
      userId: 'user123',
    });
  }, []);

  const handleCreateProduct = async () => {
    try {
      await createProduct({
        shopId: 'shop123',
        product: {
          title: 'New Product',
          body_html: '<p>Product description</p>',
          vendor: 'My Store',
          product_type: 'clothing',
          variants: [{
            price: '29.99',
            inventory_quantity: 100,
          }],
        },
        userId: 'user123',
      });
    } catch (error) {
      console.error('Create failed:', error);
    }
  };

  const handleUpdateProduct = async (productId: number) => {
    try {
      await updateProduct({
        shopId: 'shop123',
        productId,
        updates: {
          title: 'Updated Product Title',
        },
        userId: 'user123',
      });
    } catch (error) {
      console.error('Update failed:', error);
    }
  };

  const handleDeleteProduct = async (productId: number) => {
    try {
      await deleteProduct('shop123', productId, 'user123');
    } catch (error) {
      console.error('Delete failed:', error);
    }
  };

  return (
    <div>
      <button onClick={handleCreateProduct} disabled={loading}>
        Create Product
      </button>
      
      <div>
        {products.map(product => (
          <div key={product.id}>
            <h3>{product.title}</h3>
            <p>Price: ${product.variants[0]?.price}</p>
            <p>Status: {product.status}</p>
            <button onClick={() => setCurrentProduct(product)}>
              View Details
            </button>
            <button onClick={() => handleUpdateProduct(product.id)}>
              Update
            </button>
            <button onClick={() => handleDeleteProduct(product.id)}>
              Delete
            </button>
          </div>
        ))}
      </div>
      
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
    </div>
  );
}
```

### 📋 **Orders Management**

```typescript
import { useShopifyOrders } from './redux_store/shopify';

function OrdersComponent() {
  const {
    orders,
    currentOrder,
    loading,
    error,
    getOrders,
    updateOrder,
    fulfillOrder,
    refundOrder,
    searchOrders,
    setCurrentOrder,
  } = useShopifyOrders();

  useEffect(() => {
    // Load orders when component mounts
    getOrders({
      shopId: 'shop123',
      limit: 50,
      status: 'any',
      userId: 'user123',
    });
  }, []);

  const handleFulfillOrder = async (orderId: number) => {
    try {
      await fulfillOrder({
        shopId: 'shop123',
        orderId,
        fulfillment: {
          tracking_company: 'UPS',
          tracking_number: '1Z999AA1234567890',
          notify_customer: true,
        },
        userId: 'user123',
      });
    } catch (error) {
      console.error('Fulfillment failed:', error);
    }
  };

  const handleRefundOrder = async (orderId: number) => {
    try {
      await refundOrder({
        shopId: 'shop123',
        orderId,
        refund: {
          amount: '29.99',
          reason: 'customer_request',
          notify: true,
        },
        userId: 'user123',
      });
    } catch (error) {
      console.error('Refund failed:', error);
    }
  };

  return (
    <div>
      <div>
        {orders.map(order => (
          <div key={order.id}>
            <h3>Order #{order.order_number}</h3>
            <p>Total: ${order.total_price}</p>
            <p>Status: {order.financial_status}</p>
            <p>Fulfillment: {order.fulfillment_status}</p>
            <button onClick={() => setCurrentOrder(order)}>
              View Details
            </button>
            <button onClick={() => handleFulfillOrder(order.id)}>
              Fulfill
            </button>
            <button onClick={() => handleRefundOrder(order.id)}>
              Refund
            </button>
          </div>
        ))}
      </div>
      
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
    </div>
  );
}
```

### 👥 **Customers Management**

```typescript
import { useShopifyCustomers } from './redux_store/shopify';

function CustomersComponent() {
  const {
    customers,
    currentCustomer,
    loading,
    error,
    getCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    searchCustomers,
    getCustomerOrders,
    setCurrentCustomer,
  } = useShopifyCustomers();

  useEffect(() => {
    // Load customers when component mounts
    getCustomers({
      shopId: 'shop123',
      limit: 50,
      userId: 'user123',
    });
  }, []);

  const handleCreateCustomer = async () => {
    try {
      await createCustomer({
        shopId: 'shop123',
        customer: {
          first_name: 'John',
          last_name: 'Doe',
          email: 'john.doe@example.com',
          phone: '+1234567890',
        },
        userId: 'user123',
      });
    } catch (error) {
      console.error('Create failed:', error);
    }
  };

  const handleGetCustomerOrders = async (customerId: number) => {
    try {
      await getCustomerOrders({
        shopId: 'shop123',
        customerId,
        limit: 20,
        userId: 'user123',
      });
    } catch (error) {
      console.error('Failed to get customer orders:', error);
    }
  };

  return (
    <div>
      <button onClick={handleCreateCustomer} disabled={loading}>
        Create Customer
      </button>
      
      <div>
        {customers.map(customer => (
          <div key={customer.id}>
            <h3>{customer.first_name} {customer.last_name}</h3>
            <p>Email: {customer.email}</p>
            <p>Phone: {customer.phone}</p>
            <p>Total Spent: ${customer.total_spent}</p>
            <p>Orders: {customer.orders_count}</p>
            <button onClick={() => setCurrentCustomer(customer)}>
              View Details
            </button>
            <button onClick={() => handleGetCustomerOrders(customer.id)}>
              View Orders
            </button>
          </div>
        ))}
      </div>
      
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
    </div>
  );
}
```

### 🔄 **Combined Usage**

```typescript
import { useShopify } from './redux_store/shopify';

function ShopifyDashboard() {
  const { auth, products, orders, customers } = useShopify();

  return (
    <div>
      <h1>Shopify Dashboard</h1>
      
      {/* Authentication Status */}
      <div>
        <h2>Store Status</h2>
        {auth.isAuthenticated ? (
          <p>Connected to: {auth.shopName}</p>
        ) : (
          <p>No store connected</p>
        )}
      </div>

      {/* Products Summary */}
      <div>
        <h2>Products</h2>
        <p>Total: {products.totalCount}</p>
        <p>Loading: {products.loading ? 'Yes' : 'No'}</p>
      </div>

      {/* Orders Summary */}
      <div>
        <h2>Orders</h2>
        <p>Total: {orders.totalCount}</p>
        <p>Loading: {orders.loading ? 'Yes' : 'No'}</p>
      </div>

      {/* Customers Summary */}
      <div>
        <h2>Customers</h2>
        <p>Total: {customers.totalCount}</p>
        <p>Loading: {customers.loading ? 'Yes' : 'No'}</p>
      </div>
    </div>
  );
}
```

## 🎯 **Key Benefits**

### **For Developers**
- **Type Safety**: Full TypeScript support with comprehensive interfaces
- **Easy Integration**: Simple hooks-based API for all operations
- **Consistent Patterns**: Uniform API patterns across all modules
- **Error Handling**: Built-in error management and user feedback
- **Performance**: Optimized state management with minimal re-renders

### **For Users**
- **Real-time Updates**: Automatic data synchronization
- **Responsive UI**: Loading states and optimistic updates
- **Error Recovery**: Graceful error handling with retry options
- **Bulk Operations**: Efficient handling of large datasets
- **Search & Filter**: Advanced filtering and search capabilities

### **For Business**
- **Scalability**: Built to handle large-scale e-commerce operations
- **Reliability**: Robust error handling and data consistency
- **Performance**: Optimized for high-traffic applications
- **Maintainability**: Clean, modular architecture
- **Extensibility**: Easy to extend with new features

## 🔧 **Advanced Features**

### **Pagination**
```typescript
const { products, pagination, getProducts } = useShopifyProducts();

const loadMore = () => {
  if (pagination.hasNext) {
    getProducts({
      shopId: 'shop123',
      page: pagination.nextCursor,
      limit: 50,
    });
  }
};
```

### **Filtering**
```typescript
const { setFilters, getProducts } = useShopifyProducts();

const filterByStatus = (status: string) => {
  setFilters({ status });
  getProducts({
    shopId: 'shop123',
    status,
    limit: 50,
  });
};
```

### **Search**
```typescript
const { searchProducts } = useShopifyProducts();

const handleSearch = (query: string) => {
  searchProducts({
    shopId: 'shop123',
    query,
    limit: 50,
  });
};
```

### **Bulk Operations**
```typescript
const { bulkUpdate } = useShopifyProducts();

const updateMultipleProducts = () => {
  bulkUpdate({
    shopId: 'shop123',
    updates: [
      { id: 1, updates: { status: 'active' } },
      { id: 2, updates: { status: 'active' } },
      { id: 3, updates: { status: 'draft' } },
    ],
  });
};
```

## 🚀 **Getting Started**

1. **Install Dependencies**: Ensure you have Redux Toolkit and React Redux installed
2. **Import Module**: Add the Shopify module to your root reducer
3. **Configure API**: Set up your API routes configuration
4. **Use Hooks**: Start using the custom hooks in your components
5. **Handle Errors**: Implement proper error handling in your UI
6. **Test Integration**: Test the OAuth flow and API operations

## 📚 **Additional Resources**

- [Shopify API Documentation](https://shopify.dev/api)
- [Redux Toolkit Documentation](https://redux-toolkit.js.org/)
- [React Redux Hooks](https://react-redux.js.org/api/hooks)
- [TypeScript with Redux](https://redux.js.org/usage/usage-with-typescript)

## 🤝 **Contributing**

This module follows the same patterns as the Facebook and Instagram modules. When adding new features:

1. Follow the existing naming conventions
2. Add comprehensive TypeScript types
3. Include proper error handling
4. Update the documentation
5. Add usage examples

## 📄 **License**

This module is part of your Social Sync platform and follows the same licensing terms.
