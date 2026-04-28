import { useState, useEffect, useRef } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Search, TrendingUp, BookOpen, ChevronRight, Loader } from 'lucide-react'
import { searchBooks, getFeaturedBooks } from '../utils/googleBooks'
import BookCard from '../components/BookCard'
import styles from './Home.module.css'

const CATEGORIES = ['Fiction', 'Mystery', 'Science', 'Biography', 'Self-Help', 'History', 'Fantasy', 'Romance']

export default function Home() {
  const [searchParams] = useSearchParams()
  const [featured, setFeatured] = useState([])
  const [results, setResults] = useState([])
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState(null)
  const [loading, setLoading] = useState(false)
  const [featuredLoading, setFeaturedLoading] = useState(true)
  const [searchInput, setSearchInput] = useState('')
  const [page, setPage] = useState(0)
  const [totalItems, setTotalItems] = useState(0)

  useEffect(() => {
    const q = searchParams.get('q')
    if (q) { setQuery(q); setSearchInput(q); doSearch(q) }
  }, [searchParams])

  useEffect(() => {
    setFeaturedLoading(true)
    getFeaturedBooks().then(items => {
      setFeatured(items)
      setFeaturedLoading(false)
    }).catch(() => setFeaturedLoading(false))
  }, [])

  const doSearch = async (q, cat = null, pg = 0) => {
    setLoading(true)
    setPage(pg)
    try {
      const searchQ = cat ? `subject:${cat} ${q || ''}` : q
      const { items, totalItems: total } = await searchBooks(searchQ.trim() || cat || 'bestseller', 12, pg * 12)
      setResults(pg === 0 ? items : prev => [...prev, ...items])
      setTotalItems(total)
    } catch {}
    setLoading(false)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (!searchInput.trim()) return
    setQuery(searchInput)
    setActiveCategory(null)
    doSearch(searchInput, null, 0)
  }

  const handleCategory = (cat) => {
    setActiveCategory(cat)
    setQuery('')
    setSearchInput('')
    doSearch('', cat, 0)
  }

  const showingResults = results.length > 0 || query || activeCategory

  return (
    <div className={styles.page}>
      {/* Hero */}
      {!showingResults && (
        <section className={styles.hero}>
          <div className={styles.heroInner}>
            <p className={styles.heroEyebrow}>Your AI-Powered Bookstore</p>
            <h1 className={styles.heroTitle}>
              Every great story<br />begins with a <em>search.</em>
            </h1>
            <p className={styles.heroSub}>Discover millions of books. Let AI guide your next read.</p>
            <form className={styles.heroSearch} onSubmit={handleSearch}>
              <Search size={18} className={styles.heroSearchIcon} />
              <input
                className={styles.heroInput}
                type="text"
                placeholder="Search by title, author, or genre…"
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                autoFocus
              />
              <button type="submit" className={styles.heroBtn}>Search</button>
            </form>
            <div className={styles.heroCategories}>
              {CATEGORIES.map(c => (
                <button key={c} className={styles.heroCat} onClick={() => handleCategory(c)}>{c}</button>
              ))}
            </div>
          </div>
          <div className={styles.heroDecor}>
            {['📚', '🔖', '✍️', '📖', '🎭', '🌍'].map((e, i) => (
              <span key={i} className={styles.heroEmoji} style={{ animationDelay: `${i * .3}s` }}>{e}</span>
            ))}
          </div>
        </section>
      )}

      {/* Search bar (when showing results) */}
      {showingResults && (
        <div className={styles.searchBar}>
          <form className={styles.inlineSearch} onSubmit={handleSearch}>
            <Search size={16} className={styles.inlineIcon} />
            <input
              className={styles.inlineInput}
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              placeholder="Search books…"
            />
          </form>
          <div className={styles.catPills}>
            {CATEGORIES.map(c => (
              <button
                key={c}
                className={`${styles.catPill} ${activeCategory === c ? styles.activeCat : ''}`}
                onClick={() => handleCategory(c)}
              >{c}</button>
            ))}
          </div>
        </div>
      )}

      <div className={styles.content}>
        {/* Results */}
        {showingResults && (
          <section>
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>
                {activeCategory ? `${activeCategory} Books` : `Results for "${query}"`}
              </h2>
              {totalItems > 0 && <span className={styles.sectionCount}>{totalItems.toLocaleString()} found</span>}
            </div>
            {loading && page === 0 ? (
              <div className={styles.loadGrid}>
                {[...Array(8)].map((_, i) => <div key={i} className={styles.skeleton} style={{ animationDelay: `${i*.05}s` }} />)}
              </div>
            ) : (
              <>
                <div className={styles.grid}>
                  {results.map(book => <BookCard key={book.id} book={book} />)}
                </div>
                {results.length > 0 && results.length < totalItems && (
                  <button className={styles.loadMore} onClick={() => doSearch(query, activeCategory, page + 1)} disabled={loading}>
                    {loading ? <Loader size={16} className={styles.spin} /> : 'Load more books'}
                  </button>
                )}
              </>
            )}
          </section>
        )}

        {/* Featured */}
        {!showingResults && (
          <section>
            <div className={styles.sectionHead}>
              <div className={styles.sectionLabel}><TrendingUp size={16} />Featured</div>
              <h2 className={styles.sectionTitle}>Handpicked for You</h2>
            </div>
            {featuredLoading ? (
              <div className={styles.loadGrid}>
                {[...Array(8)].map((_, i) => <div key={i} className={styles.skeleton} style={{ animationDelay: `${i*.05}s` }} />)}
              </div>
            ) : (
              <div className={styles.grid}>
                {featured.map(book => <BookCard key={book.id} book={book} />)}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  )
}
