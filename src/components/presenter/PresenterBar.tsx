import { AudienceView, describeAudienceView } from '../../context/audienceView'
import { Presenter } from '../../context/usePresenter'
import { keepShortcutKeysLocal } from './keepShortcutKeysLocal'

const buttonClass = 'px-3 py-2 rounded-lg text-sm font-semibold text-white transition-colors'

export default function PresenterBar({ presenter, view }: { presenter: Presenter; view: AudienceView }) {
  const { isPresenting, isConnected, isBlocked, areNotesVisible } = presenter

  return (
    <div onKeyDown={keepShortcutKeysLocal} className="sticky top-0 z-30">
      {isPresenting && (
        <div className="min-h-16 pl-4 pr-20 py-2 flex flex-wrap items-center gap-x-4 gap-y-2 bg-slate-950 border-b border-slate-700 text-white">
          <span className="font-bold">Private host screen</span>
          <span role="status" className="flex items-center gap-2 text-sm">
            <span className={`w-3 h-3 rounded-full ${isConnected ? 'bg-emerald-400' : 'bg-red-500'}`} />
            {isConnected ? 'TV window connected' : 'TV window disconnected'}
          </span>
          {isConnected && (
            <span data-testid="tv-status" className="text-sm text-slate-300">
              On the TV: {describeAudienceView(view)}
            </span>
          )}
          <span className="ml-auto flex items-center gap-2">
            {areNotesVisible && (
              <button onClick={presenter.hideNotes} className={`${buttonClass} bg-red-700 hover:bg-red-600`}>
                Hide private notes (Esc)
              </button>
            )}
            <button
              onClick={presenter.open}
              className={`${buttonClass} ${isConnected ? 'bg-slate-700 hover:bg-slate-600' : 'bg-emerald-600 hover:bg-emerald-700'}`}
            >
              {isConnected ? 'Find TV window' : 'Reopen TV window'}
            </button>
            <button onClick={presenter.exit} className={`${buttonClass} bg-slate-700 hover:bg-slate-600`}>
              Back to one screen
            </button>
          </span>
        </div>
      )}

      {isBlocked && (
        <div
          role="alert"
          className="fixed bottom-36 inset-x-4 z-50 mx-auto max-w-xl flex flex-wrap items-center justify-center gap-3 rounded-xl bg-amber-100 text-slate-900 p-4 shadow-2xl"
        >
          <p className="basis-full text-center font-medium">
            Your browser blocked the TV window. Allow pop-ups for this site, then try again. Your game has not changed.
          </p>
          <button onClick={presenter.open} className="px-4 py-2 rounded-lg font-semibold bg-slate-900 text-white">
            Try again
          </button>
          <button onClick={presenter.dismissBlocked} className="px-4 py-2 rounded-lg font-semibold">
            Dismiss
          </button>
        </div>
      )}
    </div>
  )
}
