import { cartApi } from './api';

// Cart service. The cart is found by the X-User-Id header, which api.js adds to every request.
// Every call answers the cart: { items:[{productId,productName,price,quantity,subtotal}], itemCount, total }
const data = res => res.data;

export const getCart = () => cartApi.get('/v1/getCartDetails').then(data);
export const addItem = (productId, quantity = 1) => cartApi.post('/v1/addItemsToCart', { productId, quantity }).then(data);
export const updateQuantity = (productId, quantity) =>
  cartApi.put(`/v1/updateQuantityOfItems/${productId}`, { quantity }).then(data);
export const removeItem = productId => cartApi.delete(`/v1/removeItems/${productId}`).then(data);
export const clearCart = () => cartApi.delete('/v1/clearCart').then(data);     // answers 204, no body
