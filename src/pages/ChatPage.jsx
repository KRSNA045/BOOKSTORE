import ChatBot from '../components/ChatBot'
import styles from './ChatPage.module.css'

export default function ChatPage() {
  return (
    <div className={styles.page}>
      <div className={styles.sidebar}>
        <h1 className={styles.title}>AI Book Assistant</h1>
        <p className={styles.sub}>
          Chat with Folio to discover new books, get personalized recommendations, and build your reading list — all powered by AI.
        </p>
        <div className={styles.tips}>
          <h3>Try asking:</h3>
          <ul>
            <li>"Recommend a thriller for a dark rainy night"</li>
            <li>"I want to buy Atomic Habits"</li>
            <li>"What are the best fantasy books of 2024?"</li>
            <li>"Add The Great Gatsby to my wishlist"</li>
            <li>"Find books similar to Dune"</li>
          </ul>
        </div>
      </div>
      <div className={styles.chatWrap}>
        <ChatBot />
      </div>
    </div>
  )
}
