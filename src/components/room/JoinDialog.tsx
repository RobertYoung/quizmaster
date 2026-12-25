import { ReactNode, useEffect, useRef } from 'react'
import { useKeepKeysFromQuiz } from '../useKeepKeysFromQuiz'

export default function JoinDialog({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useKeepKeysFromQuiz(true)

  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label="Join with a phone"
      onCancel={onClose}
      className="m-auto w-full max-w-3xl rounded-2xl bg-slate-800 p-4 shadow-2xl backdrop:bg-black/70"
    >
      {children}
      <button
        onClick={onClose}
        className="w-full bg-slate-700 hover:bg-slate-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
      >
        Back to the quiz
      </button>
    </dialog>
  )
}
