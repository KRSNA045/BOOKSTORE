import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, ShoppingCart, Heart, BookOpen, Sparkles, X } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { searchBooks } from '../utils/googleBooks'
import BookCard from './BookCard'
import styles from './ChatBot.module.css'

const SYSTEM_PROMPT = `You are Folio, a warm and knowledgeable AI assistant for a premium bookstore. You help users discover, recommend, and purchase books.

Your capabilities:
- Recommend books by genre, mood, author, or theme
- Help users decide what to buy
- Answer questions about books and authors
- Guide users to add books to their cart or wishlist

When a user wants to BUY, PURCHASE, or ADD a book to cart, respond with a JSON block at the end of your message like this:
{"action":"add_to_cart","query":"[book title or search query]"}

When they want to WISHLIST a book:
{"action":"add_to_wishlist","query":"[book title or search query]"}

When they want to SEARCH or BROWSE books:
{"action":"search","query":"[search query]"}

Rules:
- Be warm, helpful, and concise
- If someone says "buy this" or "add to cart" about the current book, use that book's title
- Never make up book details - stick to what you know
- Suggest 2-3 specific book titles when recommending
- Keep responses under 150 words unless listing books`

export default function ChatBot({ currentBook, onSearch }) {
  const { addToCart, toggleWishlist } = useCart()
  const { user } = useAuth()
  const [messages, setMessages] = useState([
    {
      id: 1, role: 'assistant',
      content: `Hello${user ? ` ${user.name}` : ''}! 👋 I'm Folio, your personal book guide. I can help you find the perfect book, recommend reads based on your mood, or help you build your collection.\n\nWhat are you in the mood for today?`,
      time: new Date()
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [searchResults, setSearchResults] = useState([])
  const [actionFeedback, setActionFeedback] = useState(null)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, searchResults])

  const extractAction = (text) => {
    try {
      const match = text.match(/\{[\s\S]*?"action"[\s\S]*?\}/)
      if (match) {
        const action = JSON.parse(match[0])
        const clean = text.replace(match[0], '').trim()
        return { action, clean }
      }
    } catch {}
    return { action: null, clean: text }
  }

  const handleAction = async (action) => {
    if (!action) return
    try {
      if (action.action === 'search') {
        const { items } = await searchBooks(action.query, 6)
        setSearchResults(items)
        onSearch?.(action.query)
      } else if (action.action === 'add_to_cart') {
        const query = currentBook?.title || action.query
        const { items } = await searchBooks(query, 1)
        if (items.length > 0) {
          addToCart(items[0])
          setActionFeedback({ type: 'cart', book: items[0] })
          setSearchResults([items[0]])
          setTimeout(() => setActionFeedback(null), 3000)
        }
      } else if (action.action === 'add_to_wishlist') {
        const query = currentBook?.title || action.query
        const { items } = await searchBooks(query, 1)
        if (items.length > 0) {
          toggleWishlist(items[0])
          setActionFeedback({ type: 'wishlist', book: items[0] })
          setSearchResults([items[0]])
          setTimeout(() => setActionFeedback(null), 3000)
        }
      }
    } catch (err) {
      console.error('Action error:', err)
    }
  }

  const sendMessage = async () => {
    const text = input.trim()
    if (!text || loading) return
    setInput('')
    setSearchResults([])

    const userMsg = { id: Date.now(), role: 'user', content: text, time: new Date() }
    const history = [...messages, userMsg]
    setMessages(history)
    setLoading(true)

    try {
      const apiMessages = history.map(m => ({
        role: m.role,
        content: m.role === 'user' && currentBook
          ? `[User is currently viewing: "${currentBook.title}" by ${currentBook.authors?.join(', ')}]\n${m.content}`
          : m.content
      }))

      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: apiMessages,
        })
      })

      const data = await res.json()
      const raw = data.content?.map(c => c.text || '').join('') || 'Sorry, I had trouble with that.'
      const { action, clean } = extractAction(raw)

      const assistantMsg = { id: Date.now() + 1, role: 'assistant', content: clean, time: new Date() }
      setMessages(prev => [...prev, assistantMsg])
      await handleAction(action)
    } catch (err) {
      setMessages(prev => [...prev, {
        id: Date.now() + 1, role: 'assistant',
        content: 'Apologies, I ran into an issue. Please try again!',
        time: new Date()
      }])
    } finally {
      setLoading(false)
    }
  }

  const quickSuggestions = [
    '✨ Recommend a bestseller',
    '📚 I want a mystery novel',
    '🎭 Something like Harry Potter',
    '💡 Non-fiction about mindset',
  ]

  return (
    <div className={styles.chatContainer}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.botAvatar}><Sparkles size={18} /></div>
          <div>
            <h2 className={styles.headerTitle}>Folio AI</h2>
            <span className={styles.headerStatus}><span className={styles.dot} />Online</span>
          </div>
        </div>
        {currentBook && (
          <div className={styles.contextBadge}>
            <BookOpen size={13} />
            <span>{currentBook.title?.slice(0, 24)}{currentBook.title?.length > 24 ? '…' : ''}</span>
          </div>
        )}
      </div>

      {/* Messages */}
      <div className={styles.messages}>
        {messages.map((msg, i) => (
          <div
            key={msg.id}
            className={`${styles.msgRow} ${msg.role === 'user' ? styles.userRow : styles.assistantRow}`}
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            {msg.role === 'assistant' && (
              <div className={styles.msgAvatar}><Bot size={14} /></div>
            )}
            <div className={`${styles.bubble} ${msg.role === 'user' ? styles.userBubble : styles.assistantBubble}`}>
              {msg.content.split('\n').map((line, j) => (
                <span key={j}>{line}{j < msg.content.split('\n').length - 1 && <br />}</span>
              ))}
              <span className={styles.msgTime}>
                {msg.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            {msg.role === 'user' && (
              <div className={styles.msgAvatar} style={{ background: 'var(--gold)', color: 'white' }}>
                <User size={14} />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className={`${styles.msgRow} ${styles.assistantRow}`}>
            <div className={styles.msgAvatar}><Bot size={14} /></div>
            <div className={`${styles.bubble} ${styles.assistantBubble} ${styles.typing}`}>
              <span /><span /><span />
            </div>
          </div>
        )}

        {/* Action feedback */}
        {actionFeedback && (
          <div className={styles.actionFeedback}>
            {actionFeedback.type === 'cart'
              ? <><ShoppingCart size={14} /> Added "<strong>{actionFeedback.book.title}</strong>" to your cart!</>
              : <><Heart size={14} /> Added "<strong>{actionFeedback.book.title}</strong>" to wishlist!</>
            }
          </div>
        )}

        {/* Search results */}
        {searchResults.length > 0 && (
          <div className={styles.resultsSection}>
            <div className={styles.resultsHeader}>
              <BookOpen size={14} /> Suggested Books
              <button onClick={() => setSearchResults([])}><X size={14} /></button>
            </div>
            <div className={styles.resultsGrid}>
              {searchResults.map(book => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick suggestions */}
      {messages.length <= 2 && (
        <div className={styles.suggestions}>
          {quickSuggestions.map(s => (
            <button key={s} className={styles.suggestion} onClick={() => { setInput(s.slice(2).trim()); inputRef.current?.focus() }}>
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className={styles.inputArea}>
        <input
          ref={inputRef}
          className={styles.input}
          placeholder="Ask me anything about books…"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
          disabled={loading}
        />
        <button
          className={`${styles.sendBtn} ${input.trim() ? styles.sendActive : ''}`}
          onClick={sendMessage}
          disabled={!input.trim() || loading}
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  )
}
