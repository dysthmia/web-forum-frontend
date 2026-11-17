import { Check, Copy } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import Markdown, { type Components, type ExtraProps } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { ComponentPropsWithoutRef } from 'react'

type MarkdownCodeProps = ComponentPropsWithoutRef<'code'> & ExtraProps

const CodeHighlighter = lazy(() => import('./CodeHighlighter.tsx').then(({ CodeHighlighter: Component }) => ({ default: Component })))

const languageAliases: Readonly<Record<string, string>> = {
  'c++': 'cpp',
  cc: 'cpp',
  cxx: 'cpp',
  hpp: 'cpp',
  'c#': 'csharp',
  cs: 'csharp',
  html: 'xml',
  js: 'javascript',
  shell: 'bash',
  sh: 'bash',
  svg: 'xml',
  ts: 'typescript',
  yml: 'yaml',
}

function getLanguage(className?: string): string {
  const value = className?.match(/language-([\w+-]+)/)?.[1]?.toLowerCase()
  return value ? (languageAliases[value] ?? value) : 'text'
}

function MarkdownCode({ children, className }: MarkdownCodeProps) {
  const [copied, setCopied] = useState(false)
  const code = String(children).replace(/\n$/, '')
  const isBlock = Boolean(className?.includes('language-'))
  const language = getLanguage(className)

  if (!isBlock) return <code className="rounded bg-forum-surface px-1.5 py-0.5 font-mono text-[0.85em] text-forum-text">{children}</code>

  const copyCode = async () => {
    if (!navigator.clipboard) return

    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2_000)
    } catch {
      // Copying is unavailable in non-secure browser contexts.
    }
  }

  return <div className="my-4 overflow-hidden rounded-md border border-forum-border bg-[#282c34]"><div className="flex items-center justify-between border-b border-forum-border bg-forum-sidebar px-3 py-2"><span className="font-mono text-xs uppercase text-forum-muted">{language}</span><button type="button" onClick={() => void copyCode()} className="inline-flex items-center gap-1 rounded px-1.5 py-1 text-xs text-forum-muted hover:bg-forum-surface hover:text-forum-text focus:outline-none focus:ring-2 focus:ring-forum-focus" aria-label={copied ? 'Код скопирован' : 'Скопировать код'}>{copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />} {copied ? 'Скопировано' : 'Копировать'}</button></div><Suspense fallback={<pre className="overflow-x-auto p-4"><code className="font-mono text-xs leading-6">{code}</code></pre>}><CodeHighlighter code={code} language={language} /></Suspense></div>
}

const markdownComponents: Components = {
  a: ({ children, href }) => <a href={href} className="underline decoration-forum-muted underline-offset-2 hover:text-white">{children}</a>,
  blockquote: ({ children }) => <blockquote className="my-4 border-l-2 border-forum-muted pl-4 text-forum-muted">{children}</blockquote>,
  code: MarkdownCode,
  h1: ({ children }) => <h1 className="mb-3 mt-6 text-2xl font-semibold leading-tight first:mt-0">{children}</h1>,
  h2: ({ children }) => <h2 className="mb-3 mt-5 text-xl font-semibold leading-tight first:mt-0">{children}</h2>,
  h3: ({ children }) => <h3 className="mb-2 mt-4 text-lg font-semibold leading-tight first:mt-0">{children}</h3>,
  li: ({ children }) => <li className="my-1">{children}</li>,
  ol: ({ children }) => <ol className="my-3 list-decimal space-y-1 pl-6 marker:text-forum-muted">{children}</ol>,
  p: ({ children }) => <p className="my-3 first:mt-0 last:mb-0">{children}</p>,
  ul: ({ children }) => <ul className="my-3 list-disc space-y-1 pl-6 marker:text-forum-muted">{children}</ul>,
}

export function MarkdownContent({ content }: { content: string }) {
  return <div className="mt-3 text-sm leading-6 text-forum-text"><Markdown remarkPlugins={[remarkGfm]} skipHtml components={markdownComponents}>{content}</Markdown></div>
}
