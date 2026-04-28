import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingCart, Trash2, Plus, Minus, ArrowLeft, BookOpen, Check, Tag } from 'lucide-react'
import { useCart } from '../context/CartContext'
import styles from './Cart.module.css'

export default function Cart() {
  const { cart, removeFromCart, updateQty, clearCart, cartTotal, cartCount } = useCart()
  const [checkedOut, setCheckedOut] = useState(false)
  const [coupon, setCoupon] = useState('')
  const [couponApplied, setCouponApplied] = useState(false)

  const discount = couponApplied ? cartTotal * 0.1 : 0
  const tax = (cartTotal - discount) * 0.08
  const total = cartTotal - discount + tax

  const handleCheckout = () => {
    setCheckedOut(true)
    clearCart()
  }

  if (checkedOut) return (
    <div className={styles.successPage}>
      <div className={styles.successCard}>
        <div className={styles.successIcon}><Check size={32} /></div>
        <h1>Order Placed!</h1>
        <p>Your books are on their way. Check your email for details.</p>
        <Link to="/" className={styles.continueBtn}>Continue Shopping</Link>
      </div>
    </div>
  )

  if (cart.length === 0) return (
    <div className={styles.emptyPage}>
      <ShoppingCart size={56} strokeWidth={1} />
      <h2>Your cart is empty</h2>
      <p>Looks like you haven't added any books yet.</p>
      <Link to="/" className={styles.browseBtn}>Browse Books</Link>
    </div>
  )

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <Link to="/" className={styles.back}><ArrowLeft size={16} /> Continue Shopping</Link>
        <h1 className={styles.heading}>
          <ShoppingCart size={24} strokeWidth={1.5} /> Shopping Cart
          <span className={styles.count}>{cartCount} {cartCount === 1 ? 'item' : 'items'}</span>
        </h1>

        <div className={styles.layout}>
          {/* Items */}
          <div className={styles.items}>
            {cart.map(book => (
              <div key={book.id} className={styles.item}>
                <Link to={`/book/${book.id}`} className={styles.itemCover}>
                  {book.thumbnail
                    ? <img src={book.thumbnail} alt={book.title} />
                    : <div className={styles.itemFallback}><BookOpen size={24} /></div>
                  }
                </Link>
                <div className={styles.itemInfo}>
                  <Link to={`/book/${book.id}`}>
                    <h3 className={styles.itemTitle}>{book.title}</h3>
                  </Link>
                  <p className={styles.itemAuthor}>{book.authors?.join(', ')}</p>
                  <p className={styles.itemPrice}>${(book.price || 9.99).toFixed(2)} each</p>
                </div>
                <div className={styles.itemControls}>
                  <div className={styles.qtyRow}>
                    <button className={styles.qtyBtn} onClick={() => updateQty(book.id, book.qty - 1)}>
                      <Minus size={14} />
                    </button>
                    <span className={styles.qty}>{book.qty}</span>
                    <button className={styles.qtyBtn} onClick={() => updateQty(book.id, book.qty + 1)}>
                      <Plus size={14} />
                    </button>
                  </div>
                  <span className={styles.itemTotal}>${((book.price || 9.99) * book.qty).toFixed(2)}</span>
                  <button className={styles.removeBtn} onClick={() => removeFromCart(book.id)}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className={styles.summary}>
            <h2 className={styles.summaryTitle}>Order Summary</h2>

            <div className={styles.summaryRows}>
              <div className={styles.summaryRow}>
                <span>Subtotal ({cartCount} items)</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              {couponApplied && (
                <div className={`${styles.summaryRow} ${styles.discount}`}>
                  <span>Discount (10%)</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className={styles.summaryRow}>
                <span>Tax (8%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className={styles.summaryRow}>
                <span>Shipping</span>
                <span className={styles.free}>Free</span>
              </div>
            </div>

            {/* Coupon */}
            <div className={styles.couponRow}>
              <div className={styles.couponInput}>
                <Tag size={14} />
                <input
                  placeholder="Coupon code"
                  value={coupon}
                  onChange={e => setCoupon(e.target.value)}
                  disabled={couponApplied}
                />
              </div>
              <button
                className={styles.couponBtn}
                onClick={() => coupon.toLowerCase() === 'folio10' && setCouponApplied(true)}
                disabled={couponApplied || !coupon}
              >
                {couponApplied ? 'Applied!' : 'Apply'}
              </button>
            </div>
            {!couponApplied && <p className={styles.couponHint}>Try: FOLIO10 for 10% off</p>}

            <div className={styles.totalRow}>
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>

            <button className={styles.checkoutBtn} onClick={handleCheckout}>
              Checkout · ${total.toFixed(2)}
            </button>

            <p className={styles.secureNote}>🔒 Secure checkout. Your data is safe.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
