import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ShoppingCart, Heart, Search, BookOpen, User, LogOut, Menu, X, MessageCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import styles from './Navbar.module.css'

export default function Navbar({ onSearch }) {
  const { user, logout } = useAuth()
  const { cartCount, wishlist } = useCart()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchVal, setSearchVal] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const handleSearch = (e) => {
    e.preventDefault()
    if (!searchVal.trim()) return
    navigate(`/?q=${encodeURIComponent(searchVal.trim())}`)
    onSearch?.(searchVal.trim())
    setSearchVal('')
  }

  return (
    <nav className={styles.nav}>
      <div className={styles.inner}>
        {/* Logo */}
        <Link to="/" className={styles.logo}>
          <BookOpen size={22} strokeWidth={1.5} />
          <span>Folio</span>
        </Link>

        {/* Search */}
        <form className={styles.searchForm} onSubmit={handleSearch}>
          <Search size={16} className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            type="text"
            placeholder="Search books, authors, genres…"
            value={searchVal}
            onChange={e => setSearchVal(e.target.value)}
          />
        </form>

        {/* Nav links */}
        <div className={styles.links}>
          <Link to="/" className={`${styles.link} ${location.pathname === '/' ? styles.active : ''}`}>Browse</Link>
          <Link to="/chat" className={`${styles.link} ${location.pathname === '/chat' ? styles.active : ''}`}>
            <MessageCircle size={14} />AI Chat
          </Link>
        </div>

        {/* Actions */}
        <div className={styles.actions}>
          <Link to="/wishlist" className={styles.iconBtn} title="Wishlist">
            <Heart size={20} strokeWidth={1.5} />
            {wishlist.length > 0 && <span className={styles.badge}>{wishlist.length}</span>}
          </Link>
          <Link to="/cart" className={styles.iconBtn} title="Cart">
            <ShoppingCart size={20} strokeWidth={1.5} />
            {cartCount > 0 && <span className={styles.badge}>{cartCount}</span>}
          </Link>

          {user ? (
            <div className={styles.profileWrap}>
              <button className={styles.avatar} onClick={() => setProfileOpen(p => !p)}>
                {user.name.charAt(0).toUpperCase()}
              </button>
              {profileOpen && (
                <div className={styles.dropdown}>
                  <div className={styles.dropUser}>
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                  </div>
                  <button className={styles.dropItem} onClick={() => { logout(); setProfileOpen(false) }}>
                    <LogOut size={14} /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className={styles.authBtns}>
              <Link to="/login" className={styles.loginBtn}>Login</Link>
              <Link to="/signup" className={styles.signupBtn}>Sign up</Link>
            </div>
          )}

          <button className={styles.menuBtn} onClick={() => setMenuOpen(p => !p)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className={styles.mobileMenu}>
          <Link to="/" onClick={() => setMenuOpen(false)}>Browse</Link>
          <Link to="/chat" onClick={() => setMenuOpen(false)}>AI Chat</Link>
          <Link to="/cart" onClick={() => setMenuOpen(false)}>Cart ({cartCount})</Link>
          <Link to="/wishlist" onClick={() => setMenuOpen(false)}>Wishlist ({wishlist.length})</Link>
          {!user && <>
            <Link to="/login" onClick={() => setMenuOpen(false)}>Login</Link>
            <Link to="/signup" onClick={() => setMenuOpen(false)}>Sign up</Link>
          </>}
          {user && <button onClick={() => { logout(); setMenuOpen(false) }}>Sign out</button>}
        </div>
      )}
    </nav>
  )
}
