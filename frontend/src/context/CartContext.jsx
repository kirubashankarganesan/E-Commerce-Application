
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import { useAuth } from './AuthContext';

const CartContext = createContext();

export function CartProvider({ children }) {
  const { user, isAuthenticated } = useAuth();

  const userId = isAuthenticated ? user?.id : null;

  const [cartState, setCartState] = useState({
    ownerId: null,
    items: [],
  });

  // Load the cart belonging to the logged-in customer
  useEffect(() => {
    if (!userId) {
      return;
    }

    const storageKey = `cartItems_${userId}`;

    try {
      const savedCart = localStorage.getItem(storageKey);
      const parsedCart = savedCart ? JSON.parse(savedCart) : [];

      setCartState({
        ownerId: userId,
        items: Array.isArray(parsedCart) ? parsedCart : [],
      });
    } catch (error) {
      console.error('Unable to load customer cart:', error);

      setCartState({
        ownerId: userId,
        items: [],
      });
    }
  }, [userId]);

  // Display only the current customer's cart
  const cartItems =
    userId && cartState.ownerId === userId
      ? cartState.items
      : [];

  // Save cart separately for each customer
  useEffect(() => {
    if (!userId || cartState.ownerId !== userId) {
      return;
    }

    const storageKey = `cartItems_${userId}`;

    localStorage.setItem(
      storageKey,
      JSON.stringify(cartState.items)
    );
  }, [cartState, userId]);

  // Add product to cart only when authenticated
  const addToCart = (product) => {
    if (!isAuthenticated || !userId) {
      return false;
    }

    setCartState((currentState) => {
      if (currentState.ownerId !== userId) {
        return currentState;
      }

      const existingItem = currentState.items.find(
        (item) => item.id === product.id
      );

      let updatedItems;

      if (existingItem) {
        updatedItems = currentState.items.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        updatedItems = [
          ...currentState.items,
          { ...product, quantity: 1 },
        ];
      }

      return {
        ownerId: userId,
        items: updatedItems,
      };
    });

    return true;
  };

  // Increase quantity
  const increaseQuantity = (productId) => {
    if (!userId) return;

    setCartState((currentState) => {
      if (currentState.ownerId !== userId) {
        return currentState;
      }

      return {
        ...currentState,
        items: currentState.items.map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        ),
      };
    });
  };

  // Decrease quantity
  const decreaseQuantity = (productId) => {
    if (!userId) return;

    setCartState((currentState) => {
      if (currentState.ownerId !== userId) {
        return currentState;
      }

      return {
        ...currentState,
        items: currentState.items
          .map((item) =>
            item.id === productId
              ? { ...item, quantity: item.quantity - 1 }
              : item
          )
          .filter((item) => item.quantity > 0),
      };
    });
  };

  // Remove product
  const removeFromCart = (productId) => {
    if (!userId) return;

    setCartState((currentState) => {
      if (currentState.ownerId !== userId) {
        return currentState;
      }

      return {
        ...currentState,
        items: currentState.items.filter(
          (item) => item.id !== productId
        ),
      };
    });
  };

  // Clear the current customer's cart
  const clearCart = () => {
    if (!userId) return;

    setCartState({
      ownerId: userId,
      items: [],
    });
  };

  // Calculate total quantity
  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Calculate total price
  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}

