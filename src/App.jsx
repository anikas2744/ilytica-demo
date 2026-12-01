import React, { useEffect, useRef, useState } from 'react'
import { useStore, SCENARIOS, notify, log } from './store.jsx'
import { Icon, Switch } from './components/ui.jsx'
import PatientApp from './apps/Patient.jsx'
import CaretakerApp from './apps/Caretaker.jsx'
import DoctorApp from './apps/Doctor.jsx'

const ROLES = [['patient', 'Patient', 'Margaret'], ['caretaker', 'Caretaker', 'Sarah'], ['doctor', 'Doctor', 'Dr. Chen']]

function useWin() {
  const [w, set] = useState({ w: window.innerWidth, h: window.innerHeight })
  useEffect(() => { const f = () => set({ w: window.innerWidth, h: window.innerHeight }); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f) }, [])
  return w
}

/* background "system" events: upload, quality check, routing to the doctor */
function useSimulator() {
  const { s, up } = useStore()
  const t = s.test
  useEffect(() => {
    if (t.upload === 'offline' && !s.toggles.offline && t.status === 'saved') up(d => { d.test.upload = 'uploading'; log(d, 'system', 'Reader back online. Uploading saved result.') })
  }, [s.toggles.offline, t.upload])
  useEffect(() => {
    if (t.upload !== 'uploading') return
    const id = setTimeout(() => up(d => { d.test.upload = 'done'; d.test.qc = 'checking'; log(d, 'system', 'Upload complete (checksum verified). Quality check started.') }), 1800)
    return () => clearTimeout(id)
  }, [t.upload])
  useEffect(() => {
    if (t.qc !== 'checking') return
    const id = setTimeout(() => up(d => {
      if (d.toggles.qcFail) {
        d.test.qc = 'fail'; d.test.status = 'qc_failed'
        log(d, 'system', 'Quality check failed: air bubbles in image fields 12–19. Redo requested automatically.')
        notify(d, 'patient', 'Please redo your blood test', "The lab couldn't read your sample clearly.", { to: 'qcfail' })
        if (d.caretaker.prefs.redo.push) notify(d, 'caretaker', "Mom's sample needs a redo", 'Small air bubbles in the sample. Redo by Fri, Dec 4.', { to: 'home' })
      } else {
        d.test.qc = 'pass'; d.result.status = 'awaiting'; d.result.decision = null; d.result.message = ''; d.result.edited = false
        log(d, 'system', 'Quality check passed. Result sent to Dr. Chen for review.')
        notify(d, 'doctor', 'New result: Margaret Ellis', 'p-tau217 +17.9% vs baseline · quality check passed', { to: 'review' })
      }
    }), 2200)
    return () => clearTimeout(id)
  }, [t.qc])
}

function story(s) {
  const t = s.test, r = s.result
  const collected = t.status === 'saved' || t.status === 'qc_failed'
  return [
    { t: 'Set up the apps', d: 'Patient pairs her reader and picks a view. Caretaker takes the involvement quiz.', done: s.patient.onboarded && s.caretaker.onboarded, role: s.patient.onboarded ? 'caretaker' : 'patient' },
    { t: 'Reminder and sign-in', d: 'Push, text and phone-call escalation; Face ID with passcode fallback.', done: s.patient.signedIn || t.status === 'active' || collected, role: 'patient' },
    { t: 'Guided test at home', d: 'Split camera + animation, fill line, keyed cartridge, Ilytica Assist if something goes wrong.', done: collected, cur: t.status === 'active', role: 'patient' },
    { t: 'Upload and quality check', d: 'Saved offline if needed, then checked in the cloud. Failures get a specific reason.', done: t.qc === 'pass', bad: t.qc === 'fail', role: 'patient' },
    { t: 'Doctor reviews and signs', d: 'Baseline charts, an AI summary where every statement opens its source data, physician decision, editable message.', done: r.status === 'released', cur: r.status === 'awaiting', role: 'doctor' },
    { t: 'Patient and caretaker see it', d: 'Big icon first, details one tap away.', done: r.status === 'released' && r.seenPatient && r.seenCaretaker, cur: r.status === 'released', role: r.seenPatient ? 'caretaker' : 'patient' },
  ]
}

function hint(s) {
  const t = s.test, r = s.result, role = s.role
  if (role === 'patient') {
    if (!s.patient.onboarded) return 'Go through the 4 setup steps. Face ID and the reader search are simulated.'
    if (t.callPending) return 'An escalation call is ringing. Answer and press 1 to jump into live guidance, or decline to see Sarah get called.'
    if (!s.patient.signedIn) return 'Tap "Unlock with Face ID", or use the passcode (any 4 numbers).'
    if (t.status === 'active') return t.step === 'fill' ? 'Press and hold "Hold to fill". Turn on "Not enough blood" in Scenarios to see the error path.' : t.step === 'insert' ? 'Turn on "Cartridge goes in upside down" in Scenarios to see Ilytica Assist step in.' : 'Follow the steps. Your camera is used if you allow it; the guidance overlays are simulated.'
    if (t.status === 'saved' && r.status === 'awaiting') return 'Your part is done. Switch to Doctor to review and sign the result.'
    if (r.status === 'released' && !r.seenPatient) return 'Open the new result from the home screen.'
    if (t.status === 'overdue') return 'Try "Remind me later" to see how the caretaker is told, or start the test.'
    return 'Tap "Start my test" to begin the guided test.'
  }
  if (role === 'caretaker') {
    if (!s.caretaker.onboarded) return 'Answer the 5 quiz questions. They set the notification plan in Settings.'
    if (t.helpRequested && t.status === 'active') return 'Mom asked for help. Open her live view to see what Assist sees and what to say.'
    if (t.status === 'overdue') return 'Open "See escalation" to see every reminder, text and call so far.'
    if (r.status === 'released' && !r.seenCaretaker) return "Open Mom's new result. Caretakers see more detail than the patient."
    return 'Try "Test with her" to start an assisted test on Mom\'s phone, or "Nudge" to send her a reminder.'
  }
  if (r.status === 'awaiting') return 'Open Margaret Ellis. Click any underlined AI statement or chart point to see the source data and mark it verified, then choose a decision and sign.'
  if (r.status === 'released') return 'Released. Switch to Patient and Caretaker to see what they receive.'
  return 'Try Schedules to change escalation thresholds, or Reminders to place a call to the patient.'
}

function Side({ onClose }) {
  const { s, up, loadScenario } = useStore()
  const st = story(s)
  return <aside className="side">
    <div className="side-h"><h3>The story</h3><button className="btn sm sec2" onClick={onClose} aria-label="Close panel"><Icon n="x" s={16} /></button></div>
    <div className="side-b">
      <div className="hint"><b>Try next · </b>{hint(s)}</div>
      <div className="story">
        {st.map((x, i) => <div key={i} className={`st ${x.done ? 'done' : x.cur ? 'cur' : ''}`}>
          <span className="n" style={x.bad ? { background: 'var(--bd)', color: '#fff' } : null}>{x.done ? <Icon n="check" s={16} /> : x.bad ? '!' : i + 1}</span>
          <div><div className="t">{x.t}</div><div className="d">{x.d}</div>{!x.done && <button className="go" onClick={() => up(d => { d.role = x.role })}>Open as {x.role}<Icon n="arrR" s={14} /></button>}</div>
        </div>)}
      </div>
      <div className="lbl">Activity across all three apps</div>
      <div className="log">{s.log.slice(0, 40).map(l => <div key={l.id} className="lg"><span className={`who ${l.who}`}>{l.who === 'system' ? 'i' : l.who[0].toUpperCase()}</span><div>{l.text}<time>{l.t}</time></div></div>)}</div>
    </div>
  </aside>
}

function Scenarios({ onClose }) {
  const { s, up, loadScenario, toast } = useStore()
  const T = s.toggles
  const tg = (k, label, desc) => <div className="trow"><div><b>{label}</b><span>{desc}</span></div><Switch small on={T[k]} onChange={v => up(d => { d.toggles[k] = v })} label={label} /></div>
  return <div className="modal-bg" onClick={onClose}><div className="modal" onClick={e => e.stopPropagation()}>
    <div className="row2"><h3 className="sp">Demo controls</h3><button className="btn sm sec2" onClick={onClose}><Icon n="x" s={16} />Close</button></div>
    <p className="dsub" style={{ marginTop: 4 }}>Jump to a moment in the story. All data is synthetic and stays in this browser.</p>
    {SCENARIOS.map(x => <button key={x.id} className={`scn ${s.scenario === x.id ? 'on' : ''}`} onClick={() => { loadScenario(x.id); onClose(); toast(`Loaded: ${x.title}`) }}>
      <Icon n={x.role === 'doctor' ? 'steth' : 'user'} s={22} style={{ color: 'var(--blue)', marginTop: 2 }} /><div><b>{x.title}</b><span>{x.desc}</span></div></button>)}
    <div className="lbl" style={{ marginTop: 22 }}>What happens during the test</div>
    {tg('camera', 'Use my real camera', 'Live camera behind the guidance overlays. Detection is simulated.')}
    {tg('lowBlood', 'Not enough blood', 'The fill stalls below the line; repeated tries lead to error F-02.')}
    {tg('upsideDown', 'Cartridge goes in upside down', 'Ilytica Assist detects it at insertion and coaches the fix.')}
    {tg('offline', 'No internet', 'Result is saved on the reader and uploads when back online.')}
    {tg('qcFail', 'Sample fails the quality check', 'Cloud check rejects the sample with a specific reason.')}
  </div></div>
}

export default function App() {
  const { s, up, toastMsg, loadScenario } = useStore()
  useSimulator()
  const win = useWin()
  const [side, setSide] = useState(win.w > 1100)
  const [scn, setScn] = useState(false)
  const mobile = win.w < 600
  const role = s.role
  const unread = r => s.inbox[r].filter(x => !x.read).length
  const avH = win.h - (mobile ? 104 : 64) - 32
  const avW = win.w - (side && win.w > 1100 ? 360 : 0) - 32
  const scale = Math.min(1, avH / 864, avW / 410)
  return <div className="shell">
    <header className="topbar">
      <div className="brand"><b>ilytica</b><span>Interactive demo · synthetic data</span></div>
      <nav className="roles" aria-label="Switch user">
        {ROLES.map(([k, l, n]) => <button key={k} className={`role ${role === k ? 'on' : ''}`} onClick={() => up(d => { d.role = k })}>
          {l}<small>{n}</small>{role !== k && unread(k) > 0 && <span className="badge">{unread(k)}</span>}</button>)}
      </nav>
      <button className={`tbtn ${scn ? 'on' : ''}`} onClick={() => setScn(true)}><Icon n="layers" s={18} /><span className="lab">Scenarios</span></button>
      <button className={`tbtn ${side ? 'on' : ''}`} onClick={() => setSide(v => !v)}><Icon n="book" s={18} /><span className="lab">Story</span></button>
      <button className="tbtn" onClick={() => loadScenario(s.scenario)} title="Restart this scenario"><Icon n="refresh" s={18} /><span className="lab">Restart</span></button>
    </header>
    <div className="stage">
      {role === 'doctor' ? <div className="canvas desk"><DoctorApp /></div>
        : mobile ? <div className="canvas">{role === 'patient' ? <PatientApp full /> : <CaretakerApp full />}</div>
          : <div className="canvas">
            <div style={{ width: 390 * scale, height: 844 * scale, flex: 'none' }}>
              <div className="scaler" style={{ transform: `scale(${scale})`, transformOrigin: 'top left' }}>{role === 'patient' ? <PatientApp /> : <CaretakerApp />}</div>
            </div>
          </div>}
      {side && <Side onClose={() => setSide(false)} />}
    </div>
    {scn && <Scenarios onClose={() => setScn(false)} />}
    {toastMsg && <div className="toast" role="status"><Icon n="info" s={18} />{toastMsg}</div>}
  </div>
}
