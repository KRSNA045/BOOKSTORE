import { createContext, useContext, useState, useEffect } from 'react'

const CartContext = createContext()

const load = key => { try { return JSON.parse(localStorage.getItem(key)) || [] } catch { return [] } }
const save = (key, val) => localStorage.setItem(key, JSON.stringify(val))

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => load('folio_cart'))
  const [wishlist, setWishlist] = useState(() => load('folio_wishlist'))

  useEffect(() => save('folio_cart', cart), [cart])
  useEffect(() => save('folio_wishlist', wishlist), [wishlist])

  const addToCart = (book) => {
    setCart(prev => {
      const exists = prev.find(b => b.id === book.id)
      if (exists) return prev.map(b => b.id === book.id ? { ...b, qty: b.qty + 1 } : b)
      return [...prev, { ...book, qty: 1 }]
    })
  }

  const removeFromCart = (id) => setCart(prev => prev.filter(b => b.id !== id))

  const updateQty = (id, qty) => {
    if (qty < 1) return removeFromCart(id)
    setCart(prev => prev.map(b => b.id === id ? { ...b, qty } : b))
  }

  const clearCart = () => setCart([])

  const toggleWishlist = (book) => {
    setWishlist(prev =>
      prev.find(b => b.id === book.id) ? prev.filter(b => b.id !== book.id) : [...prev, book]
    )
  }

  const isInCart = (id) => cart.some(b => b.id === id)
  const isWishlisted = (id) => wishlist.some(b => b.id === id)

  const cartTotal = cart.reduce((sum, b) => sum + (b.price || 9.99) * b.qty, 0)
  const cartCount = cart.reduce((sum, b) => sum + b.qty, 0)

  return (
    <CartContext.Provider value={{
      cart, wishlist, addToCart, removeFromCart, updateQty, clearCart,
      toggleWishlist, isInCart, isWishlisted, cartTotal, cartCount
    }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
