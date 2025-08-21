# Simple POS API Documentation

A comprehensive Point of Sale (POS) REST API built with Express.js, TypeScript, Prisma, and SQLite.

## Table of Contents

- [Setup Instructions](#setup-instructions)
- [Environment Variables](#environment-variables)
- [Authentication](#authentication)
- [API Endpoints](#api-endpoints)
  - [Authentication](#authentication-endpoints)
  - [Users](#users-endpoints)
  - [Categories](#categories-endpoints)
  - [Products](#products-endpoints)
  - [Orders](#orders-endpoints)
- [Error Responses](#error-responses)
- [Frontend Integration Examples](#frontend-integration-examples)

## Setup Instructions

1. **Install Dependencies**
```bash
npm install
```

2. **Set up Environment Variables**
```bash
cp .env.example .env
```
Edit `.env` file with your configuration.

3. **Generate Prisma Client**
```bash
npm run db:generate
```

4. **Run Database Migrations**
```bash
npm run db:migrate
```

5. **Seed Database (Optional)**
```bash
npm run db:seed
```

6. **Start Development Server**
```bash
npm run dev
```

The API will be available at `http://localhost:3000`

## Environment Variables

```env
NODE_ENV=development
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
DATABASE_URL="file:./dev.db"
```

## Authentication

This API uses JWT (JSON Web Tokens) for authentication. Include the token in the `Authorization` header:

```
Authorization: Bearer <your-jwt-token>
```

### User Roles

- **ADMIN**: Full access to all operations
- **CASHIER**: Limited access (can create orders, view own orders)

## API Endpoints

### Authentication Endpoints

#### Register User

**POST** `/api/auth/register`

Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "username": "username",
  "password": "password123",
  "role": "CASHIER" // Optional: ADMIN | CASHIER (default: CASHIER)
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "clxxx...",
      "email": "user@example.com",
      "username": "username",
      "role": "CASHIER",
      "createdAt": "2025-08-21T10:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Login

**POST** `/api/auth/login`

Authenticate user and get access token.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "clxxx...",
      "email": "user@example.com",
      "username": "username",
      "role": "CASHIER"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Users Endpoints

#### Get All Users (Admin Only)

**GET** `/api/users`

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `page` (number, default: 1)
- `limit` (number, default: 10)

**Response:**
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "id": "clxxx...",
        "email": "user@example.com",
        "username": "username",
        "role": "CASHIER",
        "createdAt": "2025-08-21T10:00:00.000Z",
        "updatedAt": "2025-08-21T10:00:00.000Z",
        "_count": {
          "orders": 5
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "pages": 3
    }
  }
}
```

#### Get User Profile

**GET** `/api/users/profile`

Get current user's profile information.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "clxxx...",
    "email": "user@example.com",
    "username": "username",
    "role": "CASHIER",
    "createdAt": "2025-08-21T10:00:00.000Z",
    "_count": {
      "orders": 5
    }
  }
}
```

#### Update User Profile

**PUT** `/api/users/profile`

Update current user's profile.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "username": "newusername",
  "email": "newemail@example.com"
}
```

#### Change Password

**PUT** `/api/users/password`

Change current user's password.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "currentPassword": "oldpassword123",
  "newPassword": "newpassword123"
}
```

### Categories Endpoints

#### Get All Categories

**GET** `/api/categories`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "clxxx...",
      "name": "Electronics",
      "description": "Electronic devices and gadgets",
      "createdAt": "2025-08-21T10:00:00.000Z",
      "updatedAt": "2025-08-21T10:00:00.000Z",
      "_count": {
        "products": 12
      }
    }
  ]
}
```

#### Get Category by ID

**GET** `/api/categories/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "clxxx...",
    "name": "Electronics",
    "description": "Electronic devices and gadgets",
    "createdAt": "2025-08-21T10:00:00.000Z",
    "updatedAt": "2025-08-21T10:00:00.000Z",
    "products": [
      {
        "id": "clyyy...",
        "name": "Smartphone",
        "price": 699.99,
        "stock": 50
      }
    ],
    "_count": {
      "products": 12
    }
  }
}
```

#### Create Category (Admin Only)

**POST** `/api/categories`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "Electronics",
  "description": "Electronic devices and gadgets"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Category created successfully",
  "data": {
    "id": "clxxx...",
    "name": "Electronics",
    "description": "Electronic devices and gadgets",
    "createdAt": "2025-08-21T10:00:00.000Z",
    "updatedAt": "2025-08-21T10:00:00.000Z"
  }
}
```

#### Update Category (Admin Only)

**PUT** `/api/categories/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "Electronics Updated",
  "description": "Updated description"
}
```

#### Delete Category (Admin Only)

**DELETE** `/api/categories/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Category deleted successfully"
}
```

### Products Endpoints

#### Get All Products

**GET** `/api/products`

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `category` (string): Filter by category ID
- `search` (string): Search by name or description
- `page` (number, default: 1)
- `limit` (number, default: 10)

**Response:**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": "clxxx...",
        "name": "Smartphone",
        "description": "Latest smartphone with advanced features",
        "price": 699.99,
        "stock": 50,
        "categoryId": "clyyy...",
        "createdAt": "2025-08-21T10:00:00.000Z",
        "updatedAt": "2025-08-21T10:00:00.000Z",
        "category": {
          "id": "clyyy...",
          "name": "Electronics",
          "description": "Electronic devices"
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "pages": 10
    }
  }
}
```

#### Get Product by ID

**GET** `/api/products/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "clxxx...",
    "name": "Smartphone",
    "description": "Latest smartphone with advanced features",
    "price": 699.99,
    "stock": 50,
    "categoryId": "clyyy...",
    "createdAt": "2025-08-21T10:00:00.000Z",
    "updatedAt": "2025-08-21T10:00:00.000Z",
    "category": {
      "id": "clyyy...",
      "name": "Electronics",
      "description": "Electronic devices"
    }
  }
}
```

#### Create Product (Admin Only)

**POST** `/api/products`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "Smartphone",
  "description": "Latest smartphone with advanced features",
  "price": 699.99,
  "stock": 50,
  "categoryId": "clyyy..."
}
```

#### Update Product (Admin Only)

**PUT** `/api/products/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "Updated Smartphone",
  "description": "Updated description",
  "price": 799.99,
  "stock": 45,
  "categoryId": "clyyy..."
}
```

#### Update Product Stock (Admin Only)

**PATCH** `/api/products/:id/stock`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "stock": 100
}
```

#### Delete Product (Admin Only)

**DELETE** `/api/products/:id`

**Headers:**
```
Authorization: Bearer <token>
```

### Orders Endpoints

#### Get All Orders

**GET** `/api/orders`

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `status` (string): Filter by order status (PENDING, COMPLETED, CANCELLED)
- `userId` (string): Filter by user ID (Admin only)
- `page` (number, default: 1)
- `limit` (number, default: 10)

**Response:**
```json
{
  "success": true,
  "data": {
    "orders": [
      {
        "id": "clxxx...",
        "userId": "clyyy...",
        "total": 1399.98,
        "status": "COMPLETED",
        "createdAt": "2025-08-21T10:00:00.000Z",
        "updatedAt": "2025-08-21T10:00:00.000Z",
        "user": {
          "id": "clyyy...",
          "username": "customer1",
          "email": "customer1@example.com"
        },
        "orderItems": [
          {
            "id": "clzzz...",
            "quantity": 2,
            "price": 699.99,
            "product": {
              "id": "clwww...",
              "name": "Smartphone",
              "price": 699.99
            }
          }
        ]
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 50,
      "pages": 5
    }
  }
}
```

#### Get Order by ID

**GET** `/api/orders/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "clxxx...",
    "userId": "clyyy...",
    "total": 1399.98,
    "status": "COMPLETED",
    "createdAt": "2025-08-21T10:00:00.000Z",
    "updatedAt": "2025-08-21T10:00:00.000Z",
    "user": {
      "id": "clyyy...",
      "username": "customer1",
      "email": "customer1@example.com"
    },
    "orderItems": [
      {
        "id": "clzzz...",
        "quantity": 2,
        "price": 699.99,
        "product": {
          "id": "clwww...",
          "name": "Smartphone",
          "price": 699.99
        }
      }
    ]
  }
}
```

#### Create Order

**POST** `/api/orders`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "items": [
    {
      "productId": "clxxx...",
      "quantity": 2
    },
    {
      "productId": "clyyy...",
      "quantity": 1
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "id": "clxxx...",
    "userId": "clyyy...",
    "total": 1399.98,
    "status": "PENDING",
    "createdAt": "2025-08-21T10:00:00.000Z",
    "updatedAt": "2025-08-21T10:00:00.000Z",
    "user": {
      "id": "clyyy...",
      "username": "customer1",
      "email": "customer1@example.com"
    },
    "orderItems": [
      {
        "id": "clzzz...",
        "quantity": 2,
        "price": 699.99,
        "product": {
          "id": "clwww...",
          "name": "Smartphone",
          "price": 699.99
        }
      }
    ]
  }
}
```

#### Update Order Status

**PATCH** `/api/orders/:id/status`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "status": "COMPLETED"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Order status updated successfully",
  "data": {
    "id": "clxxx...",
    "status": "COMPLETED",
    // ... full order data
  }
}
```

#### Cancel Order

**DELETE** `/api/orders/:id`

Cancels an order and restores product stock.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "message": "Order cancelled successfully"
}
```

## Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "error": "Error message",
  "details": [] // Optional validation details
}
```

### Common HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid or missing token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate resource)
- `500` - Internal Server Error

## Frontend Integration Examples

### JavaScript/Fetch Examples

#### Authentication

```javascript
// Register
const registerUser = async (userData) => {
  const response = await fetch('http://localhost:3000/api/auth/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData)
  });

  const data = await response.json();

  if (data.success) {
    localStorage.setItem('token', data.data.token);
    localStorage.setItem('user', JSON.stringify(data.data.user));
  }

  return data;
};

// Login
const loginUser = async (credentials) => {
  const response = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials)
  });

  const data = await response.json();

  if (data.success) {
    localStorage.setItem('token', data.data.token);
    localStorage.setItem('user', JSON.stringify(data.data.user));
  }

  return data;
};
```

#### Making Authenticated Requests

```javascript
const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

// Get products
const getProducts = async (filters = {}) => {
  const params = new URLSearchParams(filters);
  const response = await fetch(`http://localhost:3000/api/products?${params}`, {
    headers: getAuthHeaders()
  });

  return response.json();
};

// Create order
const createOrder = async (orderData) => {
  const response = await fetch('http://localhost:3000/api/orders', {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(orderData)
  });

  return response.json();
};
```

#### React Hook Examples

```jsx
import { useState, useEffect } from 'react';

// Custom hook for API calls
const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const apiCall = async (url, options = {}) => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:3000${url}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          ...options.headers
        }
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error);
      }

      return data.data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { apiCall, loading, error };
};

// Products component
const Products = () => {
  const [products, setProducts] = useState([]);
  const { apiCall, loading, error } = useApi();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await apiCall('/api/products');
        setProducts(data.products);
      } catch (err) {
        console.error('Failed to fetch products:', err);
      }
    };

    fetchProducts();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {products.map(product => (
        <div key={product.id}>
          <h3>{product.name}</h3>
          <p>Price: ${product.price}</p>
          <p>Stock: {product.stock}</p>
        </div>
      ))}
    </div>
  );
};
```

#### Shopping Cart Example

```javascript
class ShoppingCart {
  constructor() {
    this.items = [];
  }

  addItem(product, quantity = 1) {
    const existingItem = this.items.find(item => item.productId === product.id);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      this.items.push({
        productId: product.id,
        product: product,
        quantity: quantity,
        price: product.price
      });
    }
  }

  removeItem(productId) {
    this.items = this.items.filter(item => item.productId !== productId);
  }

  getTotal() {
    return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  async checkout() {
    const orderData = {
      items: this.items.map(item => ({
        productId: item.productId,
        quantity: item.quantity
      }))
    };

    const response = await fetch('http://localhost:3000/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify(orderData)
    });

    const result = await response.json();

    if (result.success) {
      this.items = []; // Clear cart
    }

    return result;
  }
}
```

### Vue.js Example

```javascript
// store/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default {
  // Auth
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),

  // Products
  getProducts: (params) => api.get('/products', { params }),
  getProduct: (id) => api.get(`/products/${id}`),

  // Orders
  getOrders: (params) => api.get('/orders', { params }),
  createOrder: (orderData) => api.post('/orders', orderData),

  // Categories
  getCategories: () => api.get('/categories'),
};
```

This documentation provides everything needed to integrate the POS API with any frontend framework. The API is designed to be RESTful and follows common conventions for easy integration.
