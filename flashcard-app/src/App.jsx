import { useState, useEffect } from 'react'
import Flashcard from './components/Flashcard'
import FlashcardForm from './components/FlashcardForm'

const STORAGE_KEY = 'flashcard_quiz_data'

const INITIAL_CARDS = [
  {
    id: '1',
    question: 'What is the time complexity of binary search?',
    answer: 'O(log n) — Binary search halves the search space with each step, making it logarithmic in time complexity.',
  },
  {
    id: '2',
    question: 'What does CSS stand for?',
    answer: 'Cascading Style Sheets — CSS is a stylesheet language used to describe the presentation of an HTML document.',
  },
  {
    id: '3',
    question: 'What is a closure in JavaScript?',
    answer: 'A closure is a function that retains access to its outer (lexical) scope even after the outer function has returned.',
  },
  {
    id: '4',
    question: 'What is the difference between == and === in JavaScript?',
    answer: '== checks value equality with type coercion, while === checks both value and type equality without coercion (strict equality).',
  },
  {
    id: '5',
    question: 'What is the Virtual DOM in React?',
    answer: 'A lightweight in-memory representation of the real DOM. React uses it to diff changes and batch updates efficiently before applying them to the actual DOM.',
  },
]

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

function loadCards() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch (_) {}
  return INITIAL_CARDS
}

function saveCards(cards) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards))
  } catch (_) {}
}

export default function App() {
  const [cards, setCards] = useState(loadCards)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [editingCard, setEditingCard] = useState(null)
  const [darkMode, setDarkMode] = useState(() => {
    try { return localStorage.getItem('flashcard_dark') === 'true' } catch { return false }
  })
  const [searchQuery, setSearchQuery] = useState('')
  const [searchActive, setSearchActive] = useState(false)

  // Persist cards
  useEffect(() => {
    saveCards(cards)
  }, [cards])

  // Persist dark mode
  useEffect(() => {
    try { localStorage.setItem('flashcard_dark', darkMode) } catch (_) {}
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  // Filtered cards for search
  const filteredCards = searchActive && searchQuery.trim()
    ? cards.filter((c) =>
        c.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.answer.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : cards

  const safeIndex = Math.min(currentIndex, Math.max(0, filteredCards.length - 1))
  const currentCard = filteredCards[safeIndex]

  // Handlers
  const handlePrev = () => setCurrentIndex((i) => Math.max(0, i - 1))
  const handleNext = () => setCurrentIndex((i) => Math.min(filteredCards.length - 1, i + 1))

  const handleSave = ({ question, answer }) => {
    if (editingCard) {
      setCards((prev) =>
        prev.map((c) => (c.id === editingCard.id ? { ...c, question, answer } : c))
      )
      setEditingCard(null)
    } else {
      const newCard = { id: generateId(), question, answer }
      setCards((prev) => [...prev, newCard])
      setCurrentIndex(cards.length) // jump to new card
    }
  }

  const handleDelete = (id) => {
    const idx = filteredCards.findIndex((c) => c.id === id)
    setCards((prev) => prev.filter((c) => c.id !== id))
    setCurrentIndex((i) => Math.max(0, Math.min(i, filteredCards.length - 2)))
    if (idx <= currentIndex && currentIndex > 0) {
      setCurrentIndex((i) => i - 1)
    }
  }

  const handleShuffle = () => {
    setCards((prev) => {
      const shuffled = [...prev]
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
      }
      return shuffled
    })
    setCurrentIndex(0)
  }

  const handleSearchToggle = () => {
    setSearchActive((s) => !s)
    setSearchQuery('')
    setCurrentIndex(0)
  }

  return (
    <div className={`app-root ${darkMode ? 'dark' : ''}`}>
      {/* Background decoration */}
      <div className="bg-decoration" aria-hidden="true">
        <div className="bg-blob bg-blob-1" />
        <div className="bg-blob bg-blob-2" />
        <div className="bg-blob bg-blob-3" />
      </div>

      {/* Header */}
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-icon">
              <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" width="28" height="28">
                <rect x="2" y="6" width="22" height="16" rx="3" fill="currentColor" opacity="0.2"/>
                <rect x="6" y="10" width="22" height="16" rx="3" fill="currentColor" opacity="0.4"/>
                <rect x="10" y="4" width="20" height="16" rx="3" stroke="currentColor" strokeWidth="2" fill="none"/>
                <line x1="14" y1="10" x2="26" y2="10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                <line x1="14" y1="13" x2="24" y2="13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                <line x1="14" y1="16" x2="22" y2="16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <h1 className="brand-name">FlashQuiz</h1>
              <p className="brand-tagline">{cards.length} card{cards.length !== 1 ? 's' : ''} in deck</p>
            </div>
          </div>

          <div className="header-actions">
            <button
              className={`btn-tool ${searchActive ? 'btn-tool-active' : ''}`}
              onClick={handleSearchToggle}
              title="Search cards"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
            </button>

            <button
              className="btn-tool"
              onClick={handleShuffle}
              title="Shuffle cards"
              disabled={cards.length < 2}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
                <polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/>
                <polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/>
                <line x1="4" y1="4" x2="9" y2="9"/>
              </svg>
            </button>

            <button
              className={`btn-tool ${darkMode ? 'btn-tool-active' : ''}`}
              onClick={() => setDarkMode((d) => !d)}
              title={darkMode ? 'Light mode' : 'Dark mode'}
            >
              {darkMode ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
                  <circle cx="12" cy="12" r="5"/>
                  <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                  <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Search bar */}
        {searchActive && (
          <div className="search-bar-wrapper">
            <div className="search-bar">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16" className="search-icon">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input
                type="text"
                className="search-input"
                placeholder="Search by question or answer…"
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentIndex(0) }}
                autoFocus
              />
              {searchQuery && (
                <button className="search-clear" onClick={() => setSearchQuery('')}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="14" height="14">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              )}
            </div>
            {searchQuery && (
              <p className="search-results-count">
                {filteredCards.length} result{filteredCards.length !== 1 ? 's' : ''} found
              </p>
            )}
          </div>
        )}
      </header>

      {/* Main content */}
      <main className="app-main">
        <div className="main-layout">
          {/* Left: Flashcard viewer */}
          <section className="viewer-section">
            {filteredCards.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" width="64" height="64">
                    <rect x="8" y="16" width="40" height="30" rx="5" stroke="currentColor" strokeWidth="2" opacity="0.3"/>
                    <rect x="16" y="10" width="40" height="30" rx="5" stroke="currentColor" strokeWidth="2" opacity="0.6"/>
                    <line x1="24" y1="22" x2="48" y2="22" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    <line x1="24" y1="28" x2="44" y2="28" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                </div>
                <h3 className="empty-title">
                  {searchQuery ? 'No cards match your search' : 'No flashcards yet'}
                </h3>
                <p className="empty-desc">
                  {searchQuery ? 'Try different keywords.' : 'Use the form to add your first flashcard.'}
                </p>
              </div>
            ) : (
              <Flashcard
                key={currentCard?.id}
                card={currentCard}
                currentIndex={safeIndex}
                total={filteredCards.length}
                onPrev={handlePrev}
                onNext={handleNext}
                onEdit={setEditingCard}
                onDelete={handleDelete}
                darkMode={darkMode}
              />
            )}
          </section>

          {/* Right: Form */}
          <aside className="form-section">
            <FlashcardForm
              editingCard={editingCard}
              onSave={handleSave}
              onCancel={() => setEditingCard(null)}
            />
          </aside>
        </div>
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>FlashQuiz · Built with React + Vite</p>
      </footer>
    </div>
  )
}
