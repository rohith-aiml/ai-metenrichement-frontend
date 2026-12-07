import { useEffect, useState } from 'react'

// Check what the user typed. Returns an error message, or null if it is a valid page.
export function validatePageInput(raw, totalPages) {
  const value = String(raw ?? '').trim()
  if (value === '') return 'Please enter a page number.'
  if (!/^-?\d+$/.test(value)) return 'Please enter a whole number (for example 5).'
  const n = Number(value)
  if (n === 0) return 'Page 0 does not exist. Pages start at 1.'
  if (n < 0) return 'Page number cannot be negative.'
  if (n > totalPages) return `Page ${n} does not exist. There are only ${totalPages} pages.`
  return null
}

// First / prev / numbered / next / last pagination, plus "go to page" input
export default function Pagination({ page, totalPages, onPageChange }) {
  const [jumpValue, setJumpValue] = useState('')
  const [jumpError, setJumpError] = useState('')

  // Clear old input and errors when the page changes (by any control)
  useEffect(() => {
    setJumpValue('')
    setJumpError('')
  }, [page])

  if (!totalPages || totalPages <= 1) return null

  // Show at most 7 page buttons around the current page
  const pages = []
  const delta = 2
  const start = Math.max(1, page - delta)
  const end   = Math.min(totalPages, page + delta)

  if (start > 1) {
    pages.push(1)
    if (start > 2) pages.push('...')
  }
  for (let i = start; i <= end; i++) pages.push(i)
  if (end < totalPages) {
    if (end < totalPages - 1) pages.push('...')
    pages.push(totalPages)
  }

  const handleJump = (e) => {
    e.preventDefault()
    const error = validatePageInput(jumpValue, totalPages)
    if (error) {
      setJumpError(error)
      return
    }
    const target = Number(jumpValue.trim())
    if (target === page) {
      setJumpError(`You are already on page ${page}.`)
      return
    }
    setJumpError('')
    onPageChange(target)
  }

  return (
    <div className="pagination-wrap">
      <div className="pagination">
        <button
          className="page-btn"
          disabled={page <= 1}
          onClick={() => onPageChange(1)}
          title="First page"
        >«</button>

        <button
          className="page-btn"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          title="Previous page"
        >‹</button>

        {pages.map((p, i) =>
          p === '...' ? (
            <span key={`dot-${i}`} style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>…</span>
          ) : (
            <button
              key={p}
              className={`page-btn ${p === page ? 'active' : ''}`}
              onClick={() => onPageChange(p)}
            >{p}</button>
          )
        )}

        <button
          className="page-btn"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          title="Next page"
        >›</button>

        <button
          className="page-btn"
          disabled={page >= totalPages}
          onClick={() => onPageChange(totalPages)}
          title="Last page"
        >»</button>
      </div>

      <form className="page-jump" onSubmit={handleJump} noValidate>
        <span className="page-indicator">Page {page} of {totalPages}</span>
        <label htmlFor="page-jump-input" className="page-jump-label">Go to page</label>
        <input
          id="page-jump-input"
          className={`page-jump-input ${jumpError ? 'has-error' : ''}`}
          type="text"
          inputMode="numeric"
          placeholder={`1–${totalPages}`}
          value={jumpValue}
          onChange={(e) => { setJumpValue(e.target.value); if (jumpError) setJumpError('') }}
          aria-invalid={!!jumpError}
          aria-describedby={jumpError ? 'page-jump-error' : undefined}
        />
        <button type="submit" className="page-jump-btn">Go</button>
      </form>

      {jumpError && (
        <p id="page-jump-error" className="page-jump-error" role="alert">{jumpError}</p>
      )}
    </div>
  )
}
