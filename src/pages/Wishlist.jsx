import { Link } from 'react-router-dom'
import { Heart, ShoppingCart, Trash2, BookOpen } from 'lucide-react'
import { useCart } from '../context/CartContext'
import styles from './Wishlist.module.css'

export default function Wishlist() {
  const { wishlist, toggleWishlist, addToCart, isInCart } = useCart()

  if (wishlist.length === 0) return (
    <div className={styles.emptyPage}>
      <Heart size={56} strokeWidth={1} />
      <h2>Your wishlist is empty</h2>
      <p>Save books you love to come back to later.</p>
      <Link to="/" className={styles.browseBtn}>Browse Books</Link>
    </div>
  )

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <div className={styles.header}>
          <h1 className={styles.heading}><Heart size={24} strokeWidth={1.5} /> My Wishlist</h1>
          <span className={styles.count}>{wishlist.length} saved {wishlist.length === 1 ? 'book' : 'books'}</span>
        </div>
        <div className={styles.grid}>
          {wishlist.map(book => (
            <div key={book.id} className={styles.card}>
              <Link to={`/book/${book.id}`} className={styles.cover}>
                {book.thumbnail
                  ? <img src={book.thumbnail} alt={book.title} />
                  : <div className={styles.fallback}><BookOpen size={28} /></div>
                }
              </Link>
              <div className={styles.info}>
                <Link to={`/book/${book.id}`}>
                  <h3 className={styles.title}>{book.title}</h3>
                </Link>
                <p className={styles.author}>{book.authors?.join(', ')}</p>
                <p className={styles.price}>${(book.price || 9.99).toFixed(2)}</p>
                <div className={styles.actions}>
                  <button
                    className={`${styles.cartBtn} ${isInCart(book.id) ? styles.inCart : ''}`}
                    onClick={() => addToCart(book)}
                  >
                    <ShoppingCart size={14} />
                    {isInCart(book.id) ? 'In Cart' : 'Add to Cart'}
                  </button>
                  <button className={styles.removeBtn} onClick={() => toggleWishlist(book)} title="Remove">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
