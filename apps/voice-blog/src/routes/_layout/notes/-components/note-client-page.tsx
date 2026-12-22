import { useEffect, useRef, type ReactNode } from 'react'
import { NoteMainContainer } from './note-main-container'
import TableOfContent from '@/components/toc'
import type { NoteItem } from '@/types/note'
import type { TocItem } from '@/types/toc'
import { useHeaderStore } from '@/store/header-store'
import { CommentSection } from '@/components/comment'
import { NoteHeader } from './note-header'
import { useFieldStore } from '@/store/field-store'

interface NoteClientPageProps {
  note: NoteItem
  toc: TocItem[]
  children: ReactNode
}

export function NoteClientPage({ note, toc, children }: NoteClientPageProps) {
  const targetRef = useRef<HTMLDivElement>(null)
  const { setNoteState } = useHeaderStore()

  useEffect(() => {
    setNoteState({
      topic: note.topic?.name || '',
      title: note.title,
      url: typeof window !== 'undefined' ? window.location.href : '',
    })
  }, [note, setNoteState])

  // 告訴場正在讀哪一則：換一則時湧浪推一道波峰（比較新的往波源收、比較舊的往外推）
  useEffect(() => {
    useFieldStore.getState().setReading({ zone: 'notes', key: String(note.id), order: new Date(note.createdAt).getTime(), ring: null })
  }, [note.id, note.createdAt])

  // 回到列表時，標題要移回這一篇那一列

  return (
    <>
      <div>
        <div>
          <div ref={targetRef}>
            <NoteHeader note={note} />
            <NoteMainContainer>
              <article className="prose dark:prose-invert max-w-full mt-8 note-content">
                {children}
              </article>
            </NoteMainContainer>
          </div>
        </div>
        <CommentSection postId={note.id} lazyLoad />
      </div>
      <div className="relative hidden min-w-0 xl:block mt-[120px]">
        <TableOfContent toc={toc} targetRef={targetRef} />
      </div>
    </>
  )
}
