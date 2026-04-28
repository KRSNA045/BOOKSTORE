import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Star, Heart, ShoppingCart, BookOpen, ExternalLink, Check, Loader } from 'lucide-react'
import { getBookById, searchBooks } from '../utils/googleBooks'
import { useCart } from '../context/CartContext'
import BookCard from '../components/BookCard'
import ChatBot from '../components/ChatBot'
import styles from './BookDetail.module.css'

export default function BookDetail() {
  const { id } = useParams()
  const { addToCart, toggleWishlist, isInCart, isWishlisted } = useCart()
  const [book, setBook] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [added, setAdded] = useState(false)
  const [showChat, setShowChat] = useState(false)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    setLoading(true)
    setBook(null)
    getBookById(id).then(b => {
      setBook(b)
      setLoading(false)
      const q = b.categories?.[0] || b.authors?.[0] || 'fiction'
      return searchBooks(q, 6)
    }).then(({ items }) => {
      setRelated(items.filter(b => b.id !== id).slice(0, 5))
    }).catch(() => setLoading(false))
  }, [id])

  const handleAddToCart = () => {
    addToCart(book)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  if (loading) return (
    <div className={styles.loadingPage}>
      <Loader size={28} className={styles.spin} />
      <p>Loading book details…</p>
    </div>
  )

  if (!book) return (
    <div className={styles.loadingPage}>
      <BookOpen size={40} />
      <p>Book not found.</p>
      <Link to="/" className={styles.backLink}>← Back to Browse</Link>
    </div>
  )

  const desc = book.description || 'No description available.'
  const shortDesc = desc.length > 400 ? desc.slice(0, 400) + '…' : desc
  const inCart = isInCart(book.id)
  const wishlisted = isWishlisted(book.id)

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <Link to="/" className={styles.back}><ArrowLeft size={16} /> Browse</Link>

        <div className={styles.main}>
          {/* Cover */}
          <div className={styles.coverCol}>
            <div className={styles.coverWrap}>
              {book.thumbnail
                ? <img src={book.thumbnail} alt={book.title} className={styles.cover} />
                : <div className={styles.coverFallback}><BookOpen size={48} /></div>
              }
            </div>
            <div className={styles.mobileActions}>
              <button
                className={`${styles.cartBtn} ${added ? styles.added : ''} ${inCart && !added ? styles.inCart : ''}`}
                onClick={handleAddToCart}
              >
                {added ? <Check size={18} /> : <ShoppingCart size={18} />}
                {added ? 'Added to Cart!' : inCart ? 'In Cart' : 'Add to Cart'}
              </button>
              <button
                className={`${styles.wishBtn} ${wishlisted ? styles.wishlisted : ''}`}
                onClick={() => toggleWishlist(book)}
              >
                <Heart size={18} fill={wishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>

          {/* Info */}
          <div className={styles.infoCol}>
            {book.categories?.[0] && (
              <span className={styles.category}>{book.categories[0]}</span>
            )}
            <h1 className={styles.title}>{book.title}</h1>
            <p className={styles.authors}>{book.authors?.join(', ')}</p>

            <div className={styles.meta}>
              {book.averageRating && (
                <div className={styles.rating}>
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} size={14}
                      fill={s <= Math.round(book.averageRating) ? 'currentColor' : 'none'}
                    />
                  ))}
                  <span>{book.averageRating.toFixed(1)}</span>
                  {book.ratingsCount > 0 && <span className={styles.ratingCount}>({book.ratingsCount} ratings)</span>}
                </div>
              )}
              {book.pageCount && <span className={styles.metaChip}>{book.pageCount} pages</span>}
              {book.publishedDate && <span className={styles.metaChip}>{book.publishedDate.slice(0,4)}</span>}
              {book.language && <span className={styles.metaChip}>{book.language.toUpperCase()}</span>}
            </div>

            <div className={styles.desc}>
              <div dangerouslySetInnerHTML={{ __html: expanded ? desc : shortDesc }} />
              {desc.length > 400 && (
                <button className={styles.readMore} onClick={() => setExpanded(e => !e)}>
                  {expanded ? 'Show less' : 'Read more'}
                </button>
              )}
            </div>

            <div className={styles.priceRow}>
              <span className={styles.price}>${(book.price || 9.99).toFixed(2)}</span>
              <div className={styles.actionBtns}>
                <button
                  className={`${styles.cartBtn} ${added ? styles.added : ''} ${inCart && !added ? styles.inCart : ''}`}
                  onClick={handleAddToCart}
                >
                  {added ? <Check size={16} /> : <ShoppingCart size={16} />}
                  {added ? 'Added!' : inCart ? 'In Cart' : 'Add to Cart'}
                </button>
                <button
                  className={`${styles.wishBtn} ${wishlisted ? styles.wishlisted : ''}`}
                  onClick={() => toggleWishlist(book)}
                  title={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                >
                  <Heart size={16} fill={wishlisted ? 'currentColor' : 'none'} />
                  {wishlisted ? 'Wishlisted' : 'Wishlist'}
                </button>
              </div>
            </div>

            {book.previewLink && (
              <a href={book.previewLink} target="_blank" rel="noopener noreferrer" className={styles.previewLink}>
                <ExternalLink size={14} /> Preview on Google Books
              </a>
            )}

            <button className={styles.chatWithAI} onClick={() => setShowChat(s => !s)}>
              ✨ {showChat ? 'Hide AI Assistant' : 'Ask AI about this book'}
            </button>
          </div>
        </div>

        {/* Chat panel */}
        {showChat && (
          <div className={styles.chatPanel}>
            <ChatBot currentBook={book} />
          </div>
        )}

        {/* Related */}
        {related.length > 0 && (
          <section className={styles.related}>
            <h2 className={styles.relatedTitle}>You might also like</h2>
            <div className={styles.relatedGrid}>
              {related.map(b => <BookCard key={b.id} book={b} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
