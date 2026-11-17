import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MarkdownContent } from './MarkdownContent.tsx'

describe('MarkdownContent', () => {
  it('renders headings, emphasis and lists from post content', () => {
    render(<MarkdownContent content={'# Заголовок\n\n*курсив* и **жирный**\n\n- первый\n- второй'} />)

    expect(screen.getByRole('heading', { level: 1, name: 'Заголовок' })).toBeInTheDocument()
    expect(screen.getByText('курсив').tagName).toBe('EM')
    expect(screen.getByText('жирный').tagName).toBe('STRONG')
    expect(screen.getByRole('list')).toHaveTextContent('первый')
  })

  it('highlights a C++ code block and copies its source', async () => {
    const user = userEvent.setup()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })

    render(<MarkdownContent content={'```c++\nint main() {}\n```'} />)

    expect(screen.getByText('cpp')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Скопировать код' }))

    expect(writeText).toHaveBeenCalledWith('int main() {}')
    expect(screen.getByRole('button', { name: 'Код скопирован' })).toBeInTheDocument()
  })

  it('does not render HTML from a post as browser markup', () => {
    const { container } = render(<MarkdownContent content={'<img src=x onerror=alert(1) />'} />)

    expect(container.querySelector('img')).not.toBeInTheDocument()
  })
})
