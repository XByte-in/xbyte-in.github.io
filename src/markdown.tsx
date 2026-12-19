import type { ReactNode } from 'react'
import { Link } from './router'

/**
 * A small renderer for the legal pages. It understands only what those files use: "# " and "## " headings,
 * paragraphs, "- " lists, pipe tables, **bold**, *italic* and [text](url). Anything else is shown as plain text.
 */
export type Block =
  | { type: 'h1' | 'h2' | 'p'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'table'; head: string[]; rows: string[][] }

function cells(line: string): string[] {
  return line.replace(/^\s*\|/, '').replace(/\|\s*$/, '').split('|').map((cell) => cell.trim())
}

export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = []
  const lines = source.replace(/\r\n/g, '\n').split('\n')
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue
    if (line.startsWith('## ')) blocks.push({ type: 'h2', text: line.slice(3).trim() })
    else if (line.startsWith('# ')) blocks.push({ type: 'h1', text: line.slice(2).trim() })
    else if (line.startsWith('- ')) {
      const items: string[] = []
      while (i < lines.length && lines[i].trim().startsWith('- ')) items.push(lines[i++].trim().slice(2).trim())
      i--
      blocks.push({ type: 'ul', items })
    } else if (line.startsWith('|')) {
      const rows: string[][] = []
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(cells(lines[i++].trim()))
      i--
      const body = rows.filter((row) => !row.every((cell) => /^:?-{2,}:?$/.test(cell)))
      blocks.push({ type: 'table', head: body[0] ?? [], rows: body.slice(1) })
    } else blocks.push({ type: 'p', text: line })
  }
  return blocks
}

const INLINE = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|\*(.+?)\*/g

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  for (const match of text.matchAll(INLINE)) {
    if (match.index > last) out.push(text.slice(last, match.index))
    const key = match.index
    if (match[1] !== undefined) out.push(<strong key={key}>{inline(match[1])}</strong>)
    else if (match[2] !== undefined) out.push(link(match[2], match[3], key))
    else out.push(<em key={key}>{inline(match[4])}</em>)
    last = match.index + match[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

function link(text: string, url: string, key: number): ReactNode {
  if (url.startsWith('/')) return <Link key={key} href={url}>{text}</Link>
  if (url.startsWith('mailto:')) return <a key={key} href={url}>{text}</a>
  if (/^https:\/\//.test(url)) return <a key={key} href={url} target="_blank" rel="noopener noreferrer">{text}</a>
  return text // not a kind of address these pages use: show the text only
}

export function Markdown({ source }: { source: string }) {
  return (
    <>
      {parseMarkdown(source).map((block, index) => {
        switch (block.type) {
          case 'h1':
            return <h1 key={index}>{inline(block.text)}</h1>
          case 'h2':
            return <h2 key={index}>{inline(block.text)}</h2>
          case 'p':
            return <p key={index} className={/^\*[^*].*\*$/.test(block.text) ? 'meta' : undefined}>{inline(block.text)}</p>
          case 'ul':
            return <ul key={index}>{block.items.map((item, n) => <li key={n}>{inline(item)}</li>)}</ul>
          case 'table':
            return (
              <div key={index} className="table-wrap">
                <table>
                  <thead>
                    <tr>{block.head.map((cell, n) => <th key={n} scope="col">{inline(cell)}</th>)}</tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, r) => (
                      <tr key={r}>{row.map((cell, n) => <td key={n}>{inline(cell)}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
        }
      })}
    </>
  )
}

/** The text of the first "# " heading, for the browser tab. */
export function firstHeading(source: string): string | null {
  const block = parseMarkdown(source).find((b) => b.type === 'h1')
  return block && block.type === 'h1' ? block.text : null
}
