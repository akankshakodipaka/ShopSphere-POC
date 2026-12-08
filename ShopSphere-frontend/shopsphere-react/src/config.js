// All service addresses in ONE place. Change them here (or in a .env file), nowhere else.
export const API = {
  product: import.meta.env.VITE_PRODUCT_URL || 'http://localhost:8082',
  user: import.meta.env.VITE_USER_URL || 'http://localhost:8081',
  cart: import.meta.env.VITE_CART_URL || 'http://localhost:8083',
  order: import.meta.env.VITE_ORDER_URL || 'http://localhost:8084'
};

// Where a product picture is stored (the Product service serves it from its database)
export const IMAGE_PATH = '/v1/getProductImage/';
