import { useState, type CSSProperties } from 'react'
import { credibility } from '../data/content'
import { Reveal } from './Reveal'

function FigmaPointer({ label, tone }: { label: string; tone: 'blue' | 'purple' | 'green' }) {
  return (
    <span className={`strip-cursor strip-cursor--${tone}`} aria-hidden="true">
      <svg className="strip-cursor-arrow" viewBox="0 0 16 20" fill="none">
        <path
          d="M1.5 1.5L1.5 16.2L5.6 12.6L8.8 18.2L11.1 17L7.9 11.4L13.4 11.1L1.5 1.5Z"
          fill="currentColor"
          stroke="#ffffff"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
      </svg>
      <span className="strip-cursor-tag">{label}</span>
    </span>
  )
}

function AutoLayoutIcon() {
  return (
    <svg className="strip-figma-al-icon" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <rect x="1.5" y="2.5" width="2.5" height="7" rx="0.6" stroke="currentColor" strokeWidth="1.1" />
      <rect x="5" y="2.5" width="2.5" height="7" rx="0.6" stroke="currentColor" strokeWidth="1.1" />
      <rect x="8.5" y="2.5" width="2.5" height="7" rx="0.6" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  )
}

/** Pixel-perfect Figma UI3 Auto-Layout Frame with inline editable text layers. */
export function CredibilityStrip() {
  const [rows, setRows] = useState(() => credibility.map((item) => ({ ...item })))
  const [selected, setSelected] = useState<number | null>(null)
  const [editing, setEditing] = useState<{ idx: number; field: 'name' | 'detail' } | null>(null)

  const updateCell = (idx: number, field: 'name' | 'detail', value: string) => {
    setRows((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row)),
    )
  }

  return (
    <Reveal className="strip">
      {/* Figma UI3 Layer Header & Dimension Pill */}
      <span className="strip-figma-label" aria-hidden="true">
        <AutoLayoutIcon />
        <span>Credibility / Strip</span>
      </span>
      <span className="strip-figma-dims" aria-hidden="true">
        Fill × Hug
      </span>

      {/* 1px Figma selection frame + 8x8 corner resize handles */}
      <span className="strip-rule strip-rule--top" aria-hidden="true" />
      <span className="strip-rule strip-rule--bot" aria-hidden="true" />
      <span className="strip-edge strip-edge--l" aria-hidden="true" />
      <span className="strip-edge strip-edge--r" aria-hidden="true" />

      <i className="strip-handle strip-handle--tl" aria-hidden="true" />
      <i className="strip-handle strip-handle--tr" aria-hidden="true" />
      <i className="strip-handle strip-handle--bl" aria-hidden="true" />
      <i className="strip-handle strip-handle--br" aria-hidden="true" />

      <span className="strip-draw-grid" aria-hidden="true">
        <FigmaPointer label="Layout" tone="blue" />
      </span>

      <span className="strip-write-copy" aria-hidden="true">
        <i className="strip-caret" />
        <FigmaPointer label="Copy" tone="purple" />
      </span>

      <span className="strip-polish-cursor" aria-hidden="true">
        <FigmaPointer label="Polish" tone="green" />
      </span>

      {rows.map((item, index) => {
        const isSelected = selected === index
        const isEditingName = editing?.idx === index && editing.field === 'name'
        const isEditingDetail = editing?.idx === index && editing.field === 'detail'

        return (
          <div
            className={`strip-item${isSelected ? ' is-selected' : ''}`}
            key={index}
            style={{ '--i': index } as CSSProperties}
            onClick={() => setSelected(index)}
          >
            {index > 0 ? (
              <>
                <span className="strip-divider" aria-hidden="true" />
                <span className="strip-al-gap" aria-hidden="true">
                  <span className="strip-al-pill">24</span>
                </span>
              </>
            ) : null}

            <span className="strip-body">
              {isEditingName ? (
                <input
                  className="strip-input strip-input--name"
                  value={item.name}
                  autoFocus
                  aria-label="Edit organization name"
                  onChange={(e) => updateCell(index, 'name', e.target.value)}
                  onBlur={() => setEditing(null)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === 'Escape') setEditing(null)
                  }}
                />
              ) : (
                <span
                  className="strip-name strip-editable"
                  title="Click to edit text"
                  onClick={(e) => {
                    e.stopPropagation()
                    setSelected(index)
                    setEditing({ idx: index, field: 'name' })
                  }}
                >
                  {item.name}
                </span>
              )}

              {isEditingDetail ? (
                <input
                  className="strip-input strip-input--detail"
                  value={item.detail}
                  autoFocus
                  aria-label="Edit role detail"
                  onChange={(e) => updateCell(index, 'detail', e.target.value)}
                  onBlur={() => setEditing(null)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === 'Escape') setEditing(null)
                  }}
                />
              ) : (
                <span
                  className="strip-detail strip-editable"
                  title="Click to edit text"
                  onClick={(e) => {
                    e.stopPropagation()
                    setSelected(index)
                    setEditing({ idx: index, field: 'detail' })
                  }}
                >
                  {item.detail}
                </span>
              )}
            </span>
          </div>
        )
      })}
    </Reveal>
  )
}
