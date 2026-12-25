import { useState } from 'react'
import { PhoneRoom } from '../../room/usePhoneRoom'
import { keepShortcutKeysLocal } from '../presenter/keepShortcutKeysLocal'
import { releaseFocusAfterClick } from './releaseFocusAfterClick'

interface RoomBarProps {
  phones: PhoneRoom
  teamCount: number
  onShowJoin?: () => void
}

const buttonClass = 'px-3 py-1.5 rounded-lg text-sm font-semibold text-white transition-colors'

export default function RoomBar({ phones, teamCount, onShowJoin }: RoomBarProps) {
  const { room, isConnected } = phones
  const [isClosing, setIsClosing] = useState(false)
  if (!room) return null

  const online = room.seats.filter((seat) => seat.isConnected).length
  const offline = room.seats.length - online
  return (
    <div
      onKeyDown={keepShortcutKeysLocal}
      onClick={releaseFocusAfterClick}
      className="min-h-12 pl-4 pr-20 py-2 flex flex-wrap items-center gap-x-4 gap-y-2 bg-indigo-950 border-b border-indigo-700 text-white"
    >
      <span role="status" aria-label="Phone room" className="flex items-center gap-2 text-sm">
        <span className={`w-3 h-3 rounded-full ${isConnected ? 'bg-emerald-400' : 'bg-red-500'}`} />
        <span className="font-bold">{isConnected ? 'Phone room live' : 'Phone service lost'}</span>
        <span className="text-slate-200">
          {!isConnected
            ? 'Carry on without phones. They rejoin if the service comes back.'
            : room.isAddressLost
              ? 'This computer has left that network. Close the room and open a new one.'
              : `${room.seats.length} of ${teamCount} teams joined${offline > 0 ? `, ${offline} offline` : ''}`}
        </span>
      </span>
      <span className="ml-auto flex items-center gap-2">
        {onShowJoin && !isClosing && (
          <button onClick={onShowJoin} className={`${buttonClass} bg-slate-700 hover:bg-slate-600`}>
            Show join screen
          </button>
        )}
        {isClosing && <span className="text-sm">Every phone will leave the quiz.</span>}
        <button
          onClick={() => {
            if (isClosing) phones.close()
            setIsClosing(!isClosing)
          }}
          className={`${buttonClass} bg-red-700 hover:bg-red-600`}
        >
          {isClosing ? 'Close it now' : 'Close phone room'}
        </button>
        {isClosing && (
          <button onClick={() => setIsClosing(false)} className={`${buttonClass} bg-slate-700 hover:bg-slate-600`}>
            Keep it open
          </button>
        )}
      </span>
    </div>
  )
}
