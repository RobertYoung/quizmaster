import { PhoneRoom } from '../../room/usePhoneRoom'
import { HostRoom } from '../../room/protocol'
import { Team } from '../../types'
import JoinPanel from './JoinPanel'

export default function HostJoinPanel({ phones, room, teams }: { phones: PhoneRoom; room: HostRoom; teams: Team[] }) {
  return (
    <>
      <JoinPanel
        details={{ url: room.url, code: room.code, joinedTeamIds: room.seats.map((seat) => seat.teamId) }}
        teams={teams}
        offlineTeamIds={room.seats.filter((seat) => !seat.isConnected).map((seat) => seat.teamId)}
        onRelease={(teamId) => {
          const seat = room.seats.find((candidate) => candidate.teamId === teamId)
          if (seat) phones.release(seat.id)
        }}
      />
      <p className="mt-4 text-sm text-slate-300">
        One phone for each team. Free a team if its phone is lost or the wrong phone joined. Teams without a phone can
        play as usual.
      </p>
      <details className="mt-2 text-sm text-slate-300">
        <summary className="cursor-pointer font-semibold text-white">Phone cannot open the page?</summary>
        <ul className="mt-2 list-disc pl-5 space-y-1">
          <li>Check that the phone is on the same Wi-Fi as this computer, not a guest network or mobile data.</li>
          <li>If this computer asks whether Node may accept incoming connections, allow it on private networks.</li>
          <li>Some routers and guest networks stop devices from talking to each other. Use your main Wi-Fi.</li>
          <li>Turn off any VPN on this computer or the phone.</li>
          <li>If this computer has more than one address, close the room and open it on another.</li>
        </ul>
      </details>
    </>
  )
}
