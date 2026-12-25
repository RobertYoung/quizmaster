const POLL_TIMEOUT_MS = 15_000
const RETRY_MS = 1000
const LOBBY_REFRESH_MS = 3000
const MAX_ANSWER_LENGTH = 120

const app = document.getElementById('app')
const connection = document.getElementById('connection')
const problem = document.getElementById('problem')

const noDraft = { roundId: '', text: '' }

let code = /^#\d{6}$/.test(location.hash) ? location.hash.slice(1) : ''
let state = null
let tag = ''
let serial = 0
let shown = ''
let poll = null
let lobbyTimer = 0
let sending = null
let isEditing = false
let draft = noDraft

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function element(name, props = {}, ...children) {
  const node = Object.assign(document.createElement(name), props)
  node.append(...children)
  return node
}

function show(key, ...nodes) {
  if (key === shown) return
  shown = key
  app.replaceChildren(...nodes)
}

function setConnection(message) {
  connection.hidden = message === ''
  connection.textContent = message
}

async function request(path, body, signal) {
  const response = await fetch(path, {
    ...(body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    signal,
  })
  const result = await response.json()
  if (!response.ok) throw Object.assign(new Error(result.error), { status: response.status })
  return result
}

async function requestWithin(ms, path, body) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), ms)
  try {
    return await request(path, body, controller.signal)
  } finally {
    clearTimeout(timer)
  }
}

function explain(error, fallback) {
  problem.textContent = error.status ? error.message : fallback
}

function dot(color) {
  const node = element('span', { className: 'dot' })
  node.style.backgroundColor = color
  return node
}

function forgetDraft() {
  draft = noDraft
  isEditing = false
}

function leave() {
  state = null
  tag = ''
  serial = 0
  sending = null
  forgetDraft()
}

function moment() {
  const { roundId, revision, isOpen, turn, buzzer } = state?.screen ?? {}
  return JSON.stringify([roundId, revision, isOpen, turn, buzzer])
}

function accept(update) {
  if (update.serial <= serial) return
  const before = moment()
  const { seatId, screen } = state ?? {}
  serial = update.serial
  tag = update.tag
  state = update.state
  if (seatId !== state.seatId) forgetDraft()
  const next = state.screen
  if (next?.roundId !== screen?.roundId || next?.revision !== screen?.revision || next?.isOpen === false) isEditing = false
  if (moment() !== before) {
    sending = null
    problem.textContent = ''
  }
  render()
}

function render() {
  if (state.isClosed) {
    setConnection('')
    show('closed', message('The phone room has closed', 'Ask the host if you need to join again.'), joinAgain())
    return
  }
  setConnection(state.isPaused ? 'Paused. Waiting for the host.' : '')

  const { team, screen, isPaused } = state
  const badge = element('p', { className: 'team' }, dot(team.color), team.name)
  const isBlocked = isPaused || sending !== null
  switch (screen.type) {
    case 'lobby':
      show(tag, badge, message('You are in!', 'The quiz will start soon.'))
      break
    case 'waiting':
      show(tag, badge, message(screen.title, 'Look at the big screen.'))
      break
    case 'finished':
      show(tag, badge, message('That is the end of the quiz', 'Look at the big screen for the scores.'))
      break
    case 'answer':
      show(`${tag} ${isBlocked} ${isEditing}`, badge, ...heading(screen), ...answerForm(screen, isBlocked))
      break
    case 'buzzer':
      show(`${tag} ${isBlocked}`, badge, ...heading(screen), buzzer(screen, isBlocked))
      break
  }
}

function message(title, detail) {
  return element(
    'div',
    { className: 'centre stack' },
    element('h1', { textContent: title }),
    element('p', { className: 'quiet', textContent: detail })
  )
}

function heading({ category, questionNumber, totalQuestions, prompt, isPicture }) {
  return [
    element('p', { className: 'quiet', textContent: `${category}, question ${questionNumber} of ${totalQuestions}` }),
    element('h1', { textContent: prompt }),
    ...(isPicture ? [element('p', { className: 'quiet', textContent: 'Look at the big screen for the picture.' })] : []),
  ]
}

function receipt(text, isLocked) {
  return element('p', { className: isLocked ? 'receipt locked' : 'receipt', role: 'status', textContent: text })
}

function answerForm(screen, isBlocked) {
  const { options, answer, isOpen } = screen
  const hasAnswer = answer !== null
  const lockedText = hasAnswer ? 'Answers are locked. Yours is in.' : 'Answers are locked. You did not send one.'

  if (options) {
    const buttons = options.map((option, index) =>
      element('button', {
        type: 'button',
        className: 'option',
        disabled: !isOpen || isBlocked,
        ariaPressed: String(answer === index),
        textContent: `${String.fromCharCode(65 + index)}. ${option}`,
        onclick: () => answer !== index && sendAnswer(screen, index),
      })
    )
    const status = !isOpen
      ? receipt(lockedText, true)
      : hasAnswer
        ? receipt('Answer sent. You can change it until answers are locked.')
        : element('p', { className: 'quiet', textContent: 'Tap your answer.' })
    return [element('div', { className: 'stack' }, ...buttons), status]
  }

  if (!isOpen) return [...(hasAnswer ? [receipt(`Your answer: ${answer}`, true)] : []), receipt(lockedText, true)]
  if (hasAnswer && !isEditing) {
    return [
      receipt(`Answer sent: ${answer}`),
      element('button', {
        type: 'button',
        textContent: 'Change answer',
        disabled: isBlocked,
        onclick: () => {
          isEditing = true
          render()
          app.querySelector('input').focus()
        },
      }),
    ]
  }

  const input = element('input', {
    type: 'text',
    name: 'answer',
    maxLength: MAX_ANSWER_LENGTH,
    autocomplete: 'off',
    enterKeyHint: 'send',
    value: draft.roundId === screen.roundId ? draft.text : (answer ?? ''),
    oninput: () => {
      draft = { roundId: screen.roundId, text: input.value }
      sendButton.disabled = isBlocked || input.value.trim() === ''
    },
  })
  input.setAttribute('aria-label', 'Your answer')
  input.setAttribute('placeholder', 'Your answer')
  const sendButton = element('button', {
    className: 'primary',
    textContent: sending ? 'Sending…' : 'Send answer',
    disabled: isBlocked || input.value.trim() === '',
  })
  return [
    element(
      'form',
      {
        className: 'stack',
        onsubmit: (event) => {
          event.preventDefault()
          if (!sendButton.disabled) sendAnswer(screen, input.value)
        },
      },
      input,
      sendButton
    ),
  ]
}

function buzzer({ roundId, turn, buzzer: status, guessingTeam }, isBlocked) {
  const label = {
    ready: 'STOP',
    wait: 'Get ready…',
    you: 'You stopped it! Say your answer out loud',
    other: `${guessingTeam} stopped it`,
    wrong: 'Not this time. Wait for the next look',
    over: 'This one is over',
  }[status]
  return element('button', {
    type: 'button',
    className: `buzzer ${status}`,
    disabled: status !== 'ready' || isBlocked,
    textContent: label,
    onclick: () => send('/stop', { roundId, turn }, 'That did not get through. Shout “Stop!” instead.'),
  })
}

function sendAnswer({ roundId, revision }, answer) {
  return send('/answer', { roundId, revision, answer }, 'That did not get through. Check the Wi-Fi, then try again.')
}

// Once the phone has moved on without it, a request has nothing left to say, so its reply is dropped.
async function send(path, body, fallback) {
  if (sending) return
  const mine = (sending = {})
  problem.textContent = ''
  render()
  try {
    const update = await requestWithin(5000, path, body)
    if (sending !== mine) return
    sending = null
    accept(update)
  } catch (error) {
    if (sending !== mine) return
    sending = null
    explain(error, fallback)
  }
  render()
}

async function follow() {
  let isLost = false
  for (;;) {
    poll = new AbortController()
    const timer = setTimeout(() => poll.abort(), POLL_TIMEOUT_MS)
    try {
      const update = await request(`/state?seen=${isLost ? '' : tag}`, undefined, poll.signal)
      isLost = false
      accept(update)
      render()
      if (state.isClosed) return
    } catch (error) {
      if (error.status === 401) {
        const wasPlaying = state !== null
        leave()
        setConnection('')
        showJoin()
        if (wasPlaying) problem.textContent = 'The host has freed your team. Choose it again to rejoin.'
        return
      }
      isLost = true
      setConnection('Reconnecting…')
      await sleep(RETRY_MS)
    } finally {
      clearTimeout(timer)
    }
  }
}

function joinAgain() {
  return element('button', { type: 'button', textContent: 'Join again', onclick: () => location.reload() })
}

function showJoin() {
  if (code) showTeams()
  else showCode()
}

function showCode() {
  clearTimeout(lobbyTimer)
  const input = element('input', {
    type: 'text',
    name: 'code',
    inputMode: 'numeric',
    maxLength: 6,
    autocomplete: 'off',
  })
  input.setAttribute('aria-label', 'Room code')
  input.setAttribute('placeholder', '6 numbers')
  show(
    'code',
    element('h1', { textContent: 'Join the quiz' }),
    element('p', { className: 'quiet', textContent: 'Type the code from the big screen.' }),
    element(
      'form',
      {
        className: 'stack',
        onsubmit: (event) => {
          event.preventDefault()
          code = input.value.trim()
          problem.textContent = ''
          showTeams()
        },
      },
      input,
      element('button', { className: 'primary', textContent: 'Next' })
    )
  )
}

async function showTeams() {
  clearTimeout(lobbyTimer)
  try {
    const { teams } = await requestWithin(5000, '/lobby', { code })
    setConnection('')
    if (state || sending) return
    history.replaceState(null, '', `#${code}`)
    show(
      `teams ${JSON.stringify(teams)}`,
      element('h1', { textContent: 'Which team are you?' }),
      element('p', {
        className: 'quiet',
        textContent: teams.length > 0
            ? 'One phone for each team. If your team says joined, ask the host to free it.'
            : 'Waiting for the host to add your team.',
      }),
      element('div', { className: 'stack' }, ...teams.map(teamButton))
    )
  } catch (error) {
    if (error.status) {
      code = ''
      showCode()
      explain(error)
      return
    }
    setConnection('Reconnecting…')
  }
  clearTimeout(lobbyTimer)
  lobbyTimer = setTimeout(showTeams, LOBBY_REFRESH_MS)
}

function teamButton({ id, name, color, isTaken }) {
  const label = element('span', { className: 'team' }, dot(color), isTaken ? `${name} (joined)` : name)
  return element('button', { type: 'button', disabled: isTaken, onclick: () => join(id) }, label)
}

async function join(teamId) {
  if (sending) return
  sending = {}
  clearTimeout(lobbyTimer)
  problem.textContent = ''
  try {
    const update = await requestWithin(5000, '/join', { code, teamId })
    sending = null
    accept(update)
    follow()
  } catch (error) {
    sending = null
    if (error.status) await showTeams()
    else follow()
    explain(error, 'That did not get through. Try again.')
  }
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) poll?.abort()
})

show('loading', message('Quizmaster', 'Connecting…'))
follow()
