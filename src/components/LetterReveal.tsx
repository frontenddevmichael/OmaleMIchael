import { createElement, type CSSProperties } from 'react'
import { useScrub } from '../lib/hooks'

export type LetterPart = {
  text: string
  className?: string
}

type LetterRevealProps = {
  as?: 'h2' | 'h3' | 'p'
  id?: string
  className?: string
  parts: LetterPart[]
  start?: number
  end?: number
}

/**
 * Splits a heading into words and characters so each glyph can blur-fade in as
 * the heading scrolls through the viewport. The readable sentence stays on the
 * element as an aria-label; without motion (or JS) every letter is simply
 * visible.
 */
export function LetterReveal({
  as = 'h2',
  id,
  className,
  parts,
  start = 0.92,
  end = 0.42,
}: LetterRevealProps) {
  const ref = useScrub<HTMLElement>(start, end)
  const label = parts.map((part) => part.text).join(' ')
  const total = parts.reduce(
    (sum, part) => sum + Array.from(part.text).filter((char) => char.trim().length > 0).length,
    0,
  )
  let index = 0

  const children = parts.map((part, partIndex) => {
    const tokens = part.text.split(/(\s+)/)
    const nodes = tokens.map((token, tokenIndex) => {
      if (!token) return null
      if (/^\s+$/.test(token)) return ' '

      const chars = Array.from(token).map((char) => {
        const order = index
        index += 1
        return (
          <span
            className="lr-char"
            style={{ '--i': order, '--n': total } as CSSProperties}
            key={`${partIndex}-${tokenIndex}-${order}`}
          >
            {char}
          </span>
        )
      })

      return (
        <span className="lr-word" key={`${partIndex}-${tokenIndex}`}>
          {chars}
        </span>
      )
    })

    return (
      <span className={part.className} key={partIndex}>
        {nodes}
        {partIndex < parts.length - 1 ? ' ' : null}
      </span>
    )
  })

  return createElement(
    as,
    {
      ref,
      id,
      className,
      'data-letter-group': '',
      'aria-label': label,
    },
    children,
  )
}
