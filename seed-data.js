// Centralized seed data configuration
// This eliminates duplicate product/category definitions

export const SEED_CATEGORIES = [
  {
    name: 'Beverages',
    description: 'Drinks and beverages'
  },
  {
    name: 'Snacks',
    description: 'Snacks and quick bites'
  },
  {
    name: 'Electronics',
    description: 'Electronic devices and accessories'
  },
  {
    name: 'Food',
    description: 'Food items and meals'
  }
];

export const SEED_PRODUCTS = [
  // Beverages
  {
    name: 'Coca Cola',
    description: 'Classic Coca Cola 330ml can',
    price: 1.50,
    stock: 100,
    category: 'Beverages'
  },
  {
    name: 'Water Bottle',
    description: 'Pure drinking water 500ml',
    price: 0.75,
    stock: 200,
    category: 'Beverages'
  },
  {
    name: 'Coffee',
    description: 'Premium ground coffee',
    price: 3.50,
    stock: 50,
    category: 'Beverages'
  },
  // Snacks
  {
    name: 'Potato Chips',
    description: 'Crispy potato chips 150g',
    price: 2.25,
    stock: 80,
    category: 'Snacks'
  },
  {
    name: 'Chocolate Bar',
    description: 'Milk chocolate bar 100g',
    price: 1.75,
    stock: 120,
    category: 'Snacks'
  },
  // Electronics
  {
    name: 'USB Cable',
    description: 'USB-C charging cable 1m',
    price: 9.99,
    stock: 30,
    category: 'Electronics'
  },
  {
    name: 'Phone Charger',
    description: 'Universal phone charger',
    price: 15.99,
    stock: 25,
    category: 'Electronics'
  },
  // Food
  {
    name: 'Sandwich',
    description: 'Fresh ham and cheese sandwich',
    price: 4.50,
    stock: 40,
    category: 'Food'
  },
  {
    name: 'Apple',
    description: 'Fresh red apple per piece',
    price: 0.50,
    stock: 150,
    category: 'Food'
  }
];

// Sample order configuration
export const SAMPLE_ORDER_CONFIG = {
  items: [
    { productName: 'Coca Cola', quantity: 2 },
    { productName: 'Water Bottle', quantity: 1 }
  ],
  status: 'COMPLETED'
};

// For CommonJS (Node.js) compatibility
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SEED_CATEGORIES,
    SEED_PRODUCTS,
    SAMPLE_ORDER_CONFIG
  };
}
