import { useState, useEffect } from 'react'

export default function FlashcardForm({ editingCard, onSave, onCancel }) {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [errors, setErrors] = useState({})

  const isEditing = Boolean(editingCard)

  useEffect(() => {
    if (editingCard) {
      setQuestion(editingCard.question)
      setAnswer(editingCard.answer)
      setErrors({})
    } else {
      setQuestion('')
      setAnswer('')
      setErrors({})
    }
  }, [editingCard])

  const validate = () => {
    const newErrors = {}
    if (!question.trim()) newErrors.question = 'Question is required.'
    if (!answer.trim()) newErrors.answer = 'Answer is required.'
    return newErrors
  }

  const handleSubmit = () => {
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    onSave({ question: question.trim(), answer: answer.trim() })
    setQuestion('')
    setAnswer('')
    setErrors({})
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) handleSubmit()
  }

  return (
    <div className={`form-card ${isEditing ? 'form-card-edit' : ''}`}>
      <div className="form-header">
        <div className="form-title-row">
          <span className="form-icon">
            {isEditing ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="20" height="20">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="20" height="20">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
            )}
          </span>
          <h2 className="form-title">{isEditing ? 'Edit Flashcard' : 'New Flashcard'}</h2>
        </div>
        <p className="form-subtitle">
          {isEditing ? 'Update the question and answer below.' : 'Add a question and answer to create a new card.'}
        </p>
      </div>

      <div className="form-body" onKeyDown={handleKeyDown}>
        <div className="field-group">
          <label className="field-label" htmlFor="question-input">
            Question
          </label>
          <textarea
            id="question-input"
            className={`field-input ${errors.question ? 'field-error' : ''}`}
            placeholder="Enter your question here…"
            value={question}
            onChange={(e) => {
              setQuestion(e.target.value)
              if (errors.question) setErrors((prev) => ({ ...prev, question: '' }))
            }}
            rows={3}
          />
          {errors.question && <span className="error-msg">{errors.question}</span>}
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="answer-input">
            Answer
          </label>
          <textarea
            id="answer-input"
            className={`field-input ${errors.answer ? 'field-error' : ''}`}
            placeholder="Enter the answer here…"
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value)
              if (errors.answer) setErrors((prev) => ({ ...prev, answer: '' }))
            }}
            rows={3}
          />
          {errors.answer && <span className="error-msg">{errors.answer}</span>}
        </div>

        <p className="form-hint">Tip: Press Ctrl + Enter to save quickly.</p>
      </div>

      <div className="form-footer">
        {isEditing && (
          <button className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button className="btn-primary" onClick={handleSubmit}>
          {isEditing ? (
            <>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              Save Changes
            </>
          ) : (
            <>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Add Card
            </>
          )}
        </button>
      </div>
    </div>
  )
}
