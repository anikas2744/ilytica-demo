import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react'

const KEY = 'ilytica-demo-v1'
export const now = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
let uid = 1
const id = () => Date.now().toString(36) + (uid++)

export const DEFAULT_PREFS = {
  due: { push: true, text: false, call: false },
  notStarted: { push: true, text: true, call: false },
  urgency: { push: true, text: true, call: true },
  redo: { push: true, text: true, call: false },
  result: { push: true, text: false, call: false },
  quiet: true,
}
export const DEFAULT_DOCTOR = {
  freq: 14, d1: 1, d3: 3, urgency: 4, careHours: 2, reasonDays: 7, quietRespect: true, notifyUrgency: true,
  channels: {
    d0: { push: true, text: false, call: false }, d1: { push: true, text: true, call: false }, d3: { push: false, text: true, call: false },
    urg: { push: true, text: true, call: true }, reason: { push: true, text: true, call: true },
  },
}

/* Margaret's history: 8 prior draws, the 9th is today's test */
export const HISTORY = {
  dates: ['Jun 2', 'Jun 16', 'Jun 30', 'Aug 4', 'Sep 1', 'Oct 6', 'Nov 7', 'Nov 17', 'Dec 1'],
  ptau: [2.58, 2.66, 2.62, 2.68, 2.71, 2.74, 2.79, 2.83, 3.09],
  nfl: [18.1, 18.6, 18.5, 18.9, 18.3, 19.0, 18.7, 18.8, 19.1],
  gfap: [140, 145, 141, 144, 139, 146, 143, 145, 147],
  ab: [.092, .090, .091, .091, .090, .089, .090, .090, .089],
}

export function base() {
  return {
    v: 1, scenario: 'testday', role: 'patient', clock: 'Tue, Dec 1 · 9:00 AM',
    patient: { onboarded: true, signedIn: false, view: 'simple', caretakerLinked: true, audio: true, video: true, diagram: false, walkthrough: true, screen: 'home', onbStep: 0 },
    test: { status: 'due', overdueDays: 0, step: 'prep', snoozes: 0, reason: null, callPending: false, attempts: 1, assistUses: 0, issue: null, upload: 'none', qc: 'none', assisted: false, helpRequested: false },
    result: { verified: {}, status: 'none', decision: null, message: '', edited: false, repeatDays: 7, releasePatient: true, releaseCaretaker: true, releasedAt: null, seenPatient: false, seenCaretaker: false },
    caretaker: {
      onboarded: true, view: 'detailed', screen: 'home', quiz: {}, prefs: structuredClone(DEFAULT_PREFS),
      appts: [
        { id: 'a1', day: 'FRI', date: 4, mon: 'Dec', title: 'Clinic visit · Dr. Chen', sub: '10:30 AM · Riverside Neurology (synthetic)', kind: 'visit' },
        { id: 'a2', day: 'TUE', date: 15, mon: 'Dec', title: 'Blood test at home', sub: 'Repeats every 2 weeks', kind: 'test' },
      ],
    },
    doctor: { screen: 'dashboard', ...structuredClone(DEFAULT_DOCTOR), reminders: [] },
    toggles: { camera: true, offline: false, lowBlood: false, upsideDown: false, qcFail: false },
    inbox: { patient: [], caretaker: [], doctor: [] },
    log: [{ id: id(), who: 'system', text: 'Blood test 9 of 12 is due today for Margaret.', t: '9:00 AM' }],
  }
}

/* ---------- mutation helpers (use inside up(d => ...)) ---------- */
export function notify(d, role, title, body, extra = {}) {
  d.inbox[role].unshift({ id: id(), title, body, t: now(), read: false, ...extra })
}
export function log(d, who, text) { d.log.unshift({ id: id(), who, text, t: now() }) }

export function stage(s) {
  if (s.test.status !== 'overdue') return null
  const n = s.test.overdueDays, D = s.doctor
  if (n >= D.reasonDays) return 'reason'
  if (n >= D.urgency) return 'urgency'
  if (n >= D.d3) return 'd3'
  if (n >= D.d1) return 'd1'
  return 'd0'
}

export const fmtDate = (offset) => {
  const dt = new Date(2026, 11, 1 + offset)
  return dt.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
}
export const shortDate = (offset) => new Date(2026, 11, 1 + offset).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

export function draft(decision, repeatDays) {
  const pre = 'Hi Margaret, I reviewed your December 1 blood test. '
  const end = ' — Dr. Chen'
  return {
    none: pre + 'Your results look like your usual. Please keep your next test on Tuesday, December 15.' + end,
    monitor: pre + "One value moved a little. I'll keep watching it at your regular tests. Your next test is Tuesday, December 15." + end,
    repeat: pre + `One value was a little higher than your usual range. I'd like to repeat the test on ${fmtDate(repeatDays)} so we can compare. My office will call if anything else is needed.` + end,
    visit: pre + "I'd like to talk with you about one of your values. My office will call you this week to schedule a visit." + end,
    attention: pre + 'My office will call you today to talk about your results. Please keep your phone nearby.' + end,
  }[decision] || ''
}

export const SCENARIOS = [
  { id: 'onboarding', title: 'First-time setup', desc: 'Patient pairs the reader and picks a view; caretaker takes the involvement quiz.', role: 'patient' },
  { id: 'testday', title: 'Test day (start here)', desc: 'Test 9 of 12 is due today. Walk through the full guided test.', role: 'patient' },
  { id: 'overdue4', title: 'Overdue · urgency stage', desc: '4 days late. Phone call, blinking reader, live instruction mode; caretaker is called.', role: 'patient' },
  { id: 'overdue7', title: 'Overdue · reason required', desc: '7 days late. Patient must give a reason to snooze; doctor and caretaker see it.', role: 'patient' },
  { id: 'qcfail', title: 'Quality check failed', desc: 'The lab could not read the sample. Specific reason and a guided redo.', role: 'patient' },
  { id: 'review', title: 'Doctor review', desc: "Today's result is uploaded and waiting for Dr. Chen to decide and sign.", role: 'doctor' },
  { id: 'released', title: 'Result released', desc: 'Dr. Chen asked for a repeat test. See it as the patient and caretaker.', role: 'patient' },
]

export function scenario(name) {
  const d = base()
  d.scenario = name
  const done = () => { d.test.status = 'saved'; d.test.upload = 'done'; d.test.qc = 'pass'; d.test.step = 'done' }
  if (name === 'onboarding') {
    d.patient.onboarded = false; d.patient.screen = 'onb'; d.caretaker.onboarded = false; d.caretaker.screen = 'quiz'
    d.log = [{ id: id(), who: 'system', text: 'Margaret received her Ilytica kit and reader.', t: '8:30 AM' }]
  }
  if (name === 'overdue4' || name === 'overdue7') {
    const n = name === 'overdue4' ? 4 : 7
    d.clock = n === 4 ? 'Sat, Dec 5 · 12:05 PM' : 'Tue, Dec 8 · 9:00 AM'
    d.test.status = 'overdue'; d.test.overdueDays = n; d.test.callPending = n === 4; d.test.snoozes = n === 4 ? 2 : 4
    d.log = [
      { id: id(), who: 'system', text: `Margaret's test is ${n} days late.`, t: '9:00 AM' },
      { id: id(), who: 'patient', text: 'Margaret chose "Remind me later".', t: 'Wed' },
      { id: id(), who: 'system', text: 'Push reminder sent (day 0). Opened.', t: 'Tue' },
    ]
    if (n === 4) {
      d.log.unshift({ id: id(), who: 'system', text: 'Urgency stage: reader blinking, call placed to Margaret. Missed.', t: '10:00 AM' })
      notify(d, 'caretaker', "Mom's test is 4 days late", "We couldn't reach her by phone. Tap to see what's been tried.", { to: 'escalation', urgent: true })
      notify(d, 'doctor', 'Urgency stage: Margaret Ellis', '4 days overdue · patient call missed · caretaker being called', { to: 'dashboard' })
    } else {
      notify(d, 'caretaker', "Mom's test is 7 days late", "She'll need to give a reason before snoozing again.", { to: 'escalation', urgent: true })
    }
  }
  if (name === 'qcfail') {
    done(); d.test.qc = 'fail'; d.test.status = 'qc_failed'; d.patient.screen = 'qcfail'
    notify(d, 'patient', 'Please redo your blood test', "The lab couldn't read your sample clearly.", { to: 'qcfail' })
    notify(d, 'caretaker', "Mom's sample needs a redo", 'Small air bubbles in the sample. Redo by Fri, Dec 4.', { to: 'home' })
    log(d, 'system', 'Quality check failed: air bubbles in image fields 12–19. Redo requested automatically.')
  }
  if (name === 'review') {
    done(); d.result.status = 'awaiting'; d.role = 'doctor'
    notify(d, 'doctor', 'New result: Margaret Ellis', 'p-tau217 +17.9% vs baseline · quality check passed', { to: 'review' })
    log(d, 'system', 'Result uploaded and passed quality check. Sent to Dr. Chen.')
  }
  if (name === 'released') {
    done(); d.result.status = 'released'; d.result.decision = 'repeat'; d.result.message = draft('repeat', 7); d.result.releasedAt = '10:14 AM'
    d.caretaker.appts.splice(1, 0, { id: 'rep', day: 'TUE', date: 8, mon: 'Dec', title: 'Repeat blood test', sub: 'Requested by Dr. Chen', kind: 'test', isNew: true })
    notify(d, 'patient', 'Your result is ready', 'Dr. Chen reviewed your December 1 test.', { to: 'result' })
    notify(d, 'caretaker', "Mom's result is ready", 'Dr. Chen asked for one more test.', { to: 'result' })
    log(d, 'doctor', 'Dr. Chen signed and released the result: repeat test in 7 days.')
  }
  const sc = SCENARIOS.find(x => x.id === name)
  if (sc) d.role = sc.role
  return d
}

/* ---------- context ---------- */
const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) { const s = JSON.parse(raw); if (s && s.v === 1) return s }
  } catch (e) { /* ignore */ }
  return scenario('testday')
}

export function StoreProvider({ children }) {
  const [s, setS] = useState(load)
  const [toastMsg, setToast] = useState(null)
  const tRef = useRef(null)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch (e) { /* ignore */ } }, [s])
  const up = useCallback(fn => setS(prev => { const n = structuredClone(prev); fn(n); return n }), [])
  const toast = useCallback(msg => {
    setToast(msg); clearTimeout(tRef.current); tRef.current = setTimeout(() => setToast(null), 3200)
  }, [])
  const loadScenario = useCallback(name => {
    setS(prev => { const n = scenario(name); n.toggles = { ...prev.toggles, upsideDown: false, lowBlood: false, qcFail: false, offline: false }; return n })
  }, [])
  return <Ctx.Provider value={{ s, up, toast, toastMsg, loadScenario }}>{children}</Ctx.Provider>
}
