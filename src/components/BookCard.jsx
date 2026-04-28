import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ShoppingCart, Star, BookOpen, Check } from 'lucide-react'
import { useCart } from '../context/CartContext'
import styles from './BookCard.module.css'

export default function BookCard({ book, onAddToCart }) {
  const { addToCart, toggleWishlist, isInCart, isWishlisted } = useCart()
  const [added, setAdded] = useState(false)
  const inCart = isInCart(book.id)
  const wishlisted = isWishlisted(book.id)

  const handleAddToCart = (e) => {
    e.preventDefault()
    addToCart(book)
    onAddToCart?.(book)
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }

  const handleWishlist = (e) => {
    e.preventDefault()
    toggleWishlist(book)
  }

  return (
    <div className={styles.card}>
      <Link to={`/book/${book.id}`} className={styles.coverWrap}>
        {book.thumbnail
          ? <img src={book.thumbnail} alt={book.title} className={styles.cover} loading="lazy" />
          : <div className={styles.coverFallback}><BookOpen size={32} /></div>
        }
        <button
          className={`${styles.wishBtn} ${wishlisted ? styles.wishlisted : ''}`}
          onClick={handleWishlist}
          title={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart size={15} fill={wishlisted ? 'currentColor' : 'none'} />
        </button>
      </Link>

      <div className={styles.body}>
        <Link to={`/book/${book.id}`}>
          <h3 className={styles.title}>{book.title}</h3>
        </Link>
        <p className={styles.author}>{book.authors?.join(', ')}</p>

        {book.averageRating && (
          <div className={styles.rating}>
            <Star size={12} fill="currentColor" />
            <span>{book.averageRating.toFixed(1)}</span>
            {book.ratingsCount > 0 && <span className={styles.ratingCount}>({book.ratingsCount})</span>}
          </div>
        )}

        <div className={styles.footer}>
          <span className={styles.price}>${(book.price || 9.99).toFixed(2)}</span>
          <button
            className={`${styles.cartBtn} ${added ? styles.added : ''} ${inCart ? styles.inCart : ''}`}
            onClick={handleAddToCart}
          >
            {added ? <Check size={14} /> : <ShoppingCart size={14} />}
            {added ? 'Added!' : inCart ? 'In Cart' : 'Add'}
          </button>
        </div>
      </div>
    </div>
  )
}
