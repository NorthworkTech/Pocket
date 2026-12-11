import { useEffect } from 'react'

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · E Series Companion` : 'E Series Companion'
  }, [title])
}
