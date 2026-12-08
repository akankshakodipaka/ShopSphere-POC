import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as cartService from '../services/cartService';
import { useAuth } from './AuthContext';

// The customer's cart, shared by the navigation bar, product pages, cart page and checkout.
// The cart itself lives in the Cart service; this only keeps the last answer so pages can show it.
const EMPTY = { items: [], itemCount: 0, total: 0 };
const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user, isCustomer } = useAuth();
  const [cart, setCart] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Reads the cart again from the Cart service (only customers have a cart)
  const refresh = useCallback(async () => {
    if (!isCustomer) { setCart(EMPTY); return; }
    setLoading(true);
    setError('');
    try {
      setCart(await cartService.getCart());
    } catch (e) {
      setError(e.response ? 'Could not load your cart' : 'Cannot reach the Cart service');
    } finally {
      setLoading(false);
    }
  }, [isCustomer, user?.id]);

  useEffect(() => { refresh(); }, [refresh]);

  // add / update / remove answer the new cart, which replaces the old one
  const keep = async call => { const next = await call(); setCart(next); return next; };

  const value = useMemo(() => ({
    cart,
    itemCount: cart.itemCount,
    loading,
    error,
    refresh,
    addItem: (productId, quantity = 1) => keep(() => cartService.addItem(productId, quantity)),
    updateQuantity: (productId, quantity) => keep(() => cartService.updateQuantity(productId, quantity)),
    removeItem: productId => keep(() => cartService.removeItem(productId)),
    clear: async () => { await cartService.clearCart(); setCart(EMPTY); }
  }), [cart, loading, error, refresh]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
