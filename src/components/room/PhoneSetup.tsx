import { useState } from 'react'
import { PhoneRoom } from '../../room/usePhoneRoom'
import { Team } from '../../types'
import HostJoinPanel from './HostJoinPanel'

const primaryClass =
  'bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white px-6 py-3 rounded-lg font-semibold transition-colors'

export default function PhoneSetup({ phones, teams }: { phones: PhoneRoom; teams: Team[] }) {
  const { room, addresses, problem } = phones
  const [chosen, setChosen] = useState('')
  const address = addresses.some((candidate) => candidate.address === chosen) ? chosen : (addresses[0]?.address ?? '')

  return (
    <section aria-label="Team phones" className="bg-slate-800 rounded-xl p-6 mb-6 text-white">
      <h2 className="text-xl font-bold mb-1">Team phones</h2>
      {room ? (
        <HostJoinPanel phones={phones} room={room} teams={teams} />
      ) : phones.isOpenElsewhere ? (
        <>
          <p className="text-slate-300 mb-4">The phone room is open in another window.</p>
          <button onClick={phones.takeOver} className={primaryClass}>
            Control it from here
          </button>
        </>
      ) : (
        <>
          <p className="text-slate-300 mb-4">
            Let each team answer on one phone. Anyone on the network you choose can see the join page while the room is
            open, so use Wi-Fi you trust.
          </p>
          <div className="flex flex-wrap items-end gap-4">
            <label className="flex-1 min-w-56">
              <span className="block text-sm text-slate-300 mb-1">Network address</span>
              <select
                value={address}
                onChange={(e) => setChosen(e.target.value)}
                disabled={addresses.length === 0}
                className="w-full bg-slate-700 px-4 py-3 rounded-lg"
              >
                {addresses.length === 0 && <option value="">No private network found</option>}
                {addresses.map(({ address, name }) => (
                  <option key={address} value={address}>
                    {address} ({name})
                  </option>
                ))}
              </select>
            </label>
            <button onClick={phones.refresh} className="bg-slate-700 hover:bg-slate-600 px-4 py-3 rounded-lg font-semibold transition-colors">
              Check again
            </button>
            <button onClick={() => phones.open(address)} disabled={address === ''} className={primaryClass}>
              Open phone room
            </button>
          </div>
        </>
      )}
      {problem && (
        <p role="alert" className="mt-4 text-amber-200">
          {problem}
        </p>
      )}
    </section>
  )
}
