import React, { createContext, useContext, useState, useEffect } from 'react'
import { getProductImageUrl, PLACEHOLDER_IMAGE } from '../utils/productImage'

const CartContext = createContext()

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}

const loadCartFromStorage = () => {
  try {
    const savedCart = localStorage.getItem('cartItems')
    return savedCart ? JSON.parse(savedCart) : []
  } catch (err) {
    console.error('Failed to parse saved cart', err)
    return []
  }
}

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(loadCartFromStorage)

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem('cartItems', JSON.stringify(cartItems))
    } catch (err) {
      console.error('Failed to persist cart', err)
    }
  }, [cartItems])

  const formatCartProduct = (product) => {
    if (!product) return null

    return {
      id: product.id,
      title: product.title || product.name || 'Product',
      price: Number(product.price) || 0,
      quantity: 1,
      image: getProductImageUrl(product, { useThumb: true, placeholder: PLACEHOLDER_IMAGE }),
      size: product.size || '',
      color: product.color || '',
    }
  }

  const addToCart = (product) => {
    const normalized = formatCartProduct(product)
    if (!normalized) return

    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.id === normalized.id)
      if (existingItem) {
        return prevItems.map(item =>
          item.id === normalized.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }
      return [...prevItems, normalized]
    })
  }

  const removeFromCart = (productId) => {
    setCartItems(prevItems => prevItems.filter(item => item.id !== productId))
  }

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId)
      return
    }
    setCartItems(prevItems =>
      prevItems.map(item =>
        item.id === productId ? { ...item, quantity } : item
      )
    )
  }

  const clearCart = () => {
    setCartItems([])
  }

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0)
  }

  const getCartItemsCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0)
  }

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartItemsCount
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

