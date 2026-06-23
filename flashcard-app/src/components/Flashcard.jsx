import { useState, useEffect } from 'react'

export default function Flashcard({
  card,
  currentIndex,
  total,
  onPrev,
  onNext,
  onEdit,
  onDelete,
}) {
  const [showAnswer, setShowAnswer] = useState(false)
  const [isFlipping, setIsFlipping] = useState(false)

  useEffect(() => {
    setShowAnswer(false)
  }, [card])

  const handleToggleAnswer = () => {
    setIsFlipping(true)

    setTimeout(() => {
      setShowAnswer(prev => !prev)
      setIsFlipping(false)
    }, 180)
  }

  const handleEdit = () => {
    setShowAnswer(false)
    onEdit(card)
  }

  const handleDelete = () => {
    if (window.confirm(`Delete this flashcard?\n\n"${card.question}"`)) {
      onDelete(card.id)
    }
  }

  return (
    <div className="flashcard-wrapper">
      <div className="card-counter">
        <span className="counter-text">
          Card {currentIndex + 1} of {total}
        </span>

        <div className="counter-dots">
          {Array.from({ length: Math.min(total, 10) }).map((_, i) => (
            <span
              key={i}
              className={`dot ${
                i === currentIndex % 10 ? 'dot-active' : ''
              }`}
            />
          ))}
        </div>
      </div>

      <div className={`card ${isFlipping ? 'card-flipping' : ''}`}>
        <div className="card-inner">
          <div className="card-header">
            <span className="card-tag">
              {showAnswer ? 'Answer' : 'Question'}
            </span>

            <div className="card-actions">
              <button
                className="btn-icon btn-edit"
                onClick={handleEdit}
                title="Edit card"
              >
                Edit
              </button>

              <button
                className="btn-icon btn-delete"
                onClick={handleDelete}
                title="Delete card"
              >
                Delete
              </button>
            </div>
          </div>

          <div className="card-body">
            <p className="card-text">
              {showAnswer ? card.answer : card.question}
            </p>
          </div>

          <div className="card-footer">
            <button
              className={`btn-reveal ${
                showAnswer ? 'btn-hide' : 'btn-show'
              }`}
              onClick={handleToggleAnswer}
            >
              {showAnswer ? 'Hide Answer' : 'Show Answer'}
            </button>
          </div>
        </div>
      </div>

      <div className="nav-controls">
        <button
          className="btn-nav"
          onClick={onPrev}
          disabled={currentIndex === 0}
        >
          Previous
        </button>

        <button
          className="btn-nav btn-nav-next"
          onClick={onNext}
          disabled={currentIndex === total - 1}
        >
          Next
        </button>
      </div>
    </div>
  )
}