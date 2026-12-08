import { useCallback, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { errorMessage } from '../services/api';

// "Add to cart" used by the product card and the product page.
// A visitor is sent to login first; admins have no cart (canShop is false for them).
export default function useAddToCart() {
  const { user, isAdmin } = useAuth();
  const { addItem } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [addingId, setAddingId] = useState(null);

  const add = useCallback(async (product, quantity = 1) => {
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }
    setAddingId(product.id);
    try {
      await addItem(product.id, quantity);
      toast.success(`${product.name} added to your cart`);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setAddingId(null);
    }
  }, [user, addItem, toast, navigate, location]);

  return { add, addingId, canShop: !isAdmin };
}
