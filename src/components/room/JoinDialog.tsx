import { ReactNode, useEffect, useRef } from 'react'

export default function JoinDialog({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    // The quiz listens for keys on the window, and must not move on behind the dialog.
    const keepKeysFromQuiz = (e: KeyboardEvent) => e.stopImmediatePropagation()
    dialog?.showModal()
    window.addEventListener('keydown', keepKeysFromQuiz, true)
    return () => {
      window.removeEventListener('keydown', keepKeysFromQuiz, true)
      dialog?.close()
    }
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
