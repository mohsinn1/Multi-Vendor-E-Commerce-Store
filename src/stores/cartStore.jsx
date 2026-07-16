import React, { createContext, useState, useEffect, useContext } from 'react'
import { API_URL } from './authStore'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([])

  useEffect(() => {
    const savedCart = localStorage.getItem('bazaar_cart')
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart))
      } catch (e) {
        console.error("Failed to parse cart", e)
      }
    }
  }, [])

  const saveCart = (items) => {
    setCartItems(items)
    localStorage.setItem('bazaar_cart', JSON.stringify(items))
  }

  const addToCart = (offer, quantity = 1) => {
    const existingIndex = cartItems.findIndex(item => item.offer.id === offer.id)
    if (existingIndex > -1) {
      const updated = [...cartItems]
      updated[existingIndex].quantity += quantity
      saveCart(updated)
    } else {
      saveCart([...cartItems, { offer, quantity }])
    }
  }

  const removeFromCart = (offerId) => {
    saveCart(cartItems.filter(item => item.offer.id !== offerId))
  }

  const updateQuantity = (offerId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(offerId)
      return
    }
    const updated = cartItems.map(item => 
      item.offer.id === offerId ? { ...item, quantity } : item
    )
    saveCart(updated)
  }

  const clearCart = () => {
    saveCart([])
  }

  // Split and group items by vendor for the UI
  const getGroupedItems = () => {
    const groups = {}
    cartItems.forEach(item => {
      const vendorId = item.offer.vendor
      const vendorName = item.offer.vendor_name || 'Artisan Seller'
      if (!groups[vendorId]) {
        groups[vendorId] = {
          vendorId,
          vendorName,
          items: [],
          subtotal: 0,
          shippingFee: 0
        }
      }
      groups[vendorId].items.push(item)
      groups[vendorId].subtotal += parseFloat(item.offer.price) * item.quantity
      if (parseFloat(item.offer.shipping_fee) > groups[vendorId].shippingFee) {
        groups[vendorId].shippingFee = parseFloat(item.offer.shipping_fee)
      }
    })
    return Object.values(groups)
  }

  const checkout = async (shippingAddress, token) => {
    try {
      const itemsPayload = cartItems.map(item => ({
        offer_id: item.offer.id,
        quantity: item.quantity
      }))

      const response = await fetch(`${API_URL}checkout/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          items: itemsPayload,
          shipping_address: shippingAddress
        })
      })

      if (response.ok) {
        const data = await response.json()
        clearCart()
        return { success: true, order: data }
      } else {
        const errData = await response.json()
        return { success: false, error: errData.detail || "Checkout execution failed" }
      }
    } catch (error) {
      return { success: false, error: "Network error during checkout." }
    }
  }

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getGroupedItems,
    checkout,
    cartCount: cartItems.reduce((acc, item) => acc + item.quantity, 0)
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  return useContext(CartContext)
}
