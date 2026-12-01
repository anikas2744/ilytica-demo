import React, { useEffect, useState } from 'react'
import { useStore, notify, log, stage, fmtDate, shortDate, HISTORY } from '../store.jsx'
import { Icon, Btn, Steps, Choice, Seg, Switch, DECISIONS, TONE } from '../components/ui.jsx'
import { Phone, AppBar, Wordmark, BackBtn, Banner, Sheet, Cam } from '../components/phone.jsx'
import { Spark } from '../components/art.jsx'
import { ISSUES } from './PatientTest.jsx'

const go = (up, screen) => up(d => { d.caretaker.screen = screen })
const STEP_LABEL = { prep: 'Getting ready', finger: 'Placing her finger', fill: 'Filling to the line', insert: 'Inserting the cartridge', analyze: 'Reader is analysing' }
const ORDER = ['prep', 'finger', 'fill', 'insert', 'analyze']

const QUIZ = [
  { q: 'How do you usually help Mom with her tests?', a: ["I'm usually there with her", 'I check in by phone', "I'm rarely involved"] },
  { q: 'When should we remind you that a test is due?', a: ['At the same time as Mom', "Only if she hasn't started", 'Never'] },
  { q: "If Mom hasn't started her test by the end of the day, what should happen?", a: ["Remind her first. Tell me only if she still doesn't start.", 'Tell me at the same time as her.', "Don't tell me. I'll check the app."] },
  { q: 'If Mom misses the urgent phone call, should we call you?', a: ['Yes, call me', 'Text me instead', 'No'] },
  { q: "Do you want to see Mom's results after Dr. Chen reviews them?", a: ['Yes, with details', 'Just the summary', 'No'] },
]

function Quiz() {
  const { s, up, toast } = useStore()
  const [i, setI] = useState(0)
  const [ans, setAns] = useState(s.caretaker.quiz || {})
  const Q = QUIZ[i]
  const finish = () => up(d => {
    const p = d.caretaker.prefs
    p.due = { push: ans[1] === 0, text: false, call: false }
    p.notStarted = { push: ans[2] !== 2, text: ans[2] === 1 || ans[2] === 0, call: false }
    p.urgency = { push: true, text: true, call: ans[3] === 0 }
    p.result = { push: ans[4] !== 2, text: false, call: false }
    d.caretaker.quiz = ans; d.caretaker.onboarded = true; d.caretaker.screen = 'home'
    d.caretaker.view = ans[0] === 2 ? 'simple' : 'detailed'
    log(d, 'caretaker', 'Sarah finished the involvement quiz. Notification plan created.')
  })
  return <>
    <AppBar left={i > 0 ? <BackBtn onClick={() => setI(i - 1)} /> : <Wordmark />} right={<span className="mini" style={{ fontWeight: 650 }}>{i + 1} of {QUIZ.length}</span>} />
    <div className="ct">
      <Steps n={QUIZ.length} cur={i} />
      <p className="k">How involved do you want to be?</p>
      <h1 className="h1p">{Q.q}</h1>
      {Q.a.map((a, j) => <Choice key={j} on={ans[i] === j} onClick={() => setAns({ ...ans, [i]: j })}>{a}</Choice>)}
      <div className="card" style={{ padding: '14px 16px', background: 'var(--b50)', borderColor: 'var(--b100)' }}><p className="mini" style={{ color: 'var(--blue-d)' }}>Your answers set your notification plan. You can fine-tune each alert afterwards.</p></div>
    </div>
    <div className="ft"><Btn size="md" right="arrR" disabled={ans[i] === undefined} style={{ height: 58, fontSize: 18 }} onClick={() => { if (i < QUIZ.length - 1) setI(i + 1); else { finish(); toast('Notification plan saved') } }}>{i < QUIZ.length - 1 ? 'Next question' : 'Finish'}</Btn></div>
  </>
}

function momStatus(s) {
  const t = s.test, r = s.result
  if (r.status === 'released') return { pill: ['s-ok', 'file', 'Result ready'], line: 'Dr. Chen sent her result.' }
  if (t.status === 'qc_failed') return { pill: ['s-bd', 'refresh', 'Needs a redo'], line: 'The lab couldn’t read her sample.' }
  if (t.status === 'saved') {
    if (t.upload === 'offline') return { pill: ['s-nt', 'wifiOff', 'Saved offline'], line: 'Saved on her reader until she’s online.' }
    if (t.qc === 'pass') return { pill: ['s-in', 'steth', 'With Dr. Chen'], line: 'Waiting for Dr. Chen to review.' }
    return { pill: ['s-in', 'upload', 'Sending'], line: 'Uploading and checking quality.' }
  }
  if (t.status === 'active') return { pill: ['s-in', 'play', `Step ${ORDER.indexOf(t.step) + 1} of 5`], line: STEP_LABEL[t.step] + '…' }
  if (t.status === 'overdue') { const st = stage(s); return { pill: [st === 'urgency' || st === 'reason' ? 's-bd' : 's-wa', 'alert', `${t.overdueDays} days late`], line: st === 'urgency' ? 'Urgency stage: calls in progress.' : st === 'reason' ? 'She must give a reason to snooze.' : 'Reminders are going out.' } }
  return { pill: ['s-in', 'clock', 'Due today by 6 PM'], line: 'Not started yet.' }
}

function NudgeSheet({ onClose }) {
  const { up, toast } = useStore()
  const [ch, setCh] = useState('push')
  const [msg, setMsg] = useState("Hi Mom, it's time for your blood test. Call me if you want help.")
  return <Sheet onClose={onClose}>
    <p style={{ fontSize: 20, fontWeight: 700 }}>Send Mom a nudge</p>
    <Seg options={[['push', 'Push', 'bell'], ['text', 'Text', 'msg'], ['call', 'Call', 'phone']]} value={ch} onChange={setCh} />
    {ch !== 'call' && <textarea className="inp" style={{ minHeight: 86, padding: 12 }} value={msg} onChange={e => setMsg(e.target.value)} />}
    <Btn size="md" icon="send" onClick={() => {
      up(d => { if (ch !== 'call') notify(d, 'patient', ch === 'push' ? 'Sarah sent a reminder' : 'Text from Sarah', msg, { to: 'home' }); log(d, 'caretaker', `Sarah sent a ${ch} nudge to Margaret.`) })
      toast(ch === 'call' ? 'Calling Mom… (simulated)' : 'Sent. Switch to Patient to see it arrive.'); onClose()
    }}>{ch === 'call' ? 'Call Mom' : 'Send'}</Btn>
  </Sheet>
}

function Home() {
  const { s, up, toast } = useStore()
  const [nudge, setNudge] = useState(false)
  const m = momStatus(s)
  const rel = s.result.status === 'released'
  const D = DECISIONS[rel ? s.result.decision : 'none']
  const seg = <div style={{ width: 170 }}><Seg options={[['simple', 'Simple'], ['detailed', 'Detailed']]} value={s.caretaker.view} onChange={v => up(d => { d.caretaker.view = v })} itemStyle={{ height: 36, fontSize: 14 }} style={{ padding: 3 }} /></div>
  const help = s.test.helpRequested && s.test.status === 'active' && <button className="card row2" style={{ background: 'var(--bd50)', borderColor: 'var(--bd100)', padding: '14px 16px' }} onClick={() => go(up, 'assist')}>
    <Icon n="alert" s={26} style={{ color: 'var(--bd)' }} /><div className="sp"><p className="t1">Mom asked for help</p><p className="t2">Open her live view and coach her</p></div><Icon n="chevR" s={22} style={{ color: 'var(--bd)' }} /></button>
  const resultCard = <button className="card row2" style={{ padding: '14px 16px', ...(rel && !s.result.seenCaretaker ? { borderColor: 'var(--blue)', borderWidth: 2 } : {}) }} onClick={() => go(up, 'result')}>
    <span className={`ri ${D.cls}`} style={{ width: 38, height: 38 }}><Icon n={D.icon} s={20} /></span>
    <div className="sp"><div className="t1">{rel ? `Dec 1 · ${D.label.toLowerCase()}` : 'Nov 17 · no action needed'}</div><div className="t2">Reviewed by Dr. Chen</div></div><Icon n="chevR" s={22} style={{ color: 'var(--blue)' }} /></button>
  if (s.caretaker.view === 'simple') return <>
    <AppBar left={<Wordmark />} right={seg} />
    <div className="ct">
      <h1 className="h1p">Mom: {m.pill[2].toLowerCase()}</h1>
      <p className="bp">{m.line}</p>
      {help}
      <Btn kind="blu" size="lg2" icon="phone" onClick={() => toast('Calling Mom… (simulated)')}>Call Mom</Btn>
      <Btn kind="sec2" size="lg2" icon="users" onClick={() => go(up, 'assist')}>Help Mom test</Btn>
      {s.test.status === 'overdue' && <Btn kind="sec2" size="lg2" icon="alert" onClick={() => go(up, 'escalation')}>What's been tried</Btn>}
      {resultCard}
    </div>
    <CTabs cur="home" />
  </>
  return <>
    <AppBar left={<Wordmark />} right={seg} />
    <div className="ct" style={{ gap: 12 }}>
      {help}
      <div className="card" style={{ padding: 16 }}>
        <div className="row2"><span className="av" style={{ width: 48, height: 48, background: '#7A9AB5' }}>ME</span><div className="sp"><div style={{ fontSize: 19, fontWeight: 700 }}>Mom · Margaret Ellis</div><div className="mini">Test 9 of 12 · Reader 0428</div></div></div>
        <div className="row2" style={{ marginTop: 14, gap: 10, flexWrap: 'wrap' }}><span className={`pill pm ${m.pill[0]}`}><Icon n={m.pill[1]} s={16} />{m.pill[2]}</span><span className="mini" style={{ fontSize: 14 }}>{m.line}</span></div>
        {s.test.status === 'overdue' && <Btn kind="dgb" size="md" icon="alert" style={{ marginTop: 14, height: 48, fontSize: 16 }} onClick={() => go(up, 'escalation')}>See escalation</Btn>}
        <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
          <Btn kind="sec2" size="md" icon="bell" style={{ flex: 1, fontSize: 16 }} onClick={() => setNudge(true)}>Nudge</Btn>
          <Btn kind="blu" size="md" icon="users" style={{ flex: 1, fontSize: 16 }} onClick={() => go(up, 'assist')}>Test with her</Btn>
        </div>
      </div>
      <div className="card" style={{ padding: 16 }}>
        <div className="row2"><div className="sp" style={{ fontSize: 16, fontWeight: 650 }}>Tests on time since June</div><b style={{ fontSize: 26 }}>{s.test.status === 'saved' || rel ? '9 of 9' : '8 of 8'}</b></div>
        <div className="cells" style={{ marginTop: 10, gap: 5 }}>{Array.from({ length: 9 }, (_, i) => <i key={i} className={i === 6 ? 'l' : i === 8 && !(s.test.status === 'saved' || rel) ? (s.test.status === 'overdue' ? 'm' : 'f') : ''} style={{ width: 30, height: 12 }} />)}</div>
      </div>
      <div className="card" style={{ padding: '14px 16px' }}>
        <div className="row2" style={{ marginBottom: 6 }}><div className="sp" style={{ fontSize: 16, fontWeight: 650 }}>Coming up</div><button className="mini" style={{ color: 'var(--blue)', fontWeight: 650 }} onClick={() => go(up, 'schedule')}>See all</button></div>
        <div className="lst">{s.caretaker.appts.slice(0, 2).map(a => <div key={a.id} className="li"><span className="dbx" style={a.kind === 'visit' ? { background: 'var(--vs50)' } : null}><small style={a.kind === 'visit' ? { color: 'var(--vs)' } : null}>{a.day}</small><b>{a.date}</b></span><div className="sp"><div className="t1">{a.title}</div><div className="t2">{a.sub}</div></div></div>)}</div>
      </div>
      {resultCard}
    </div>
    <CTabs cur="home" />
    {nudge && <NudgeSheet onClose={() => setNudge(false)} />}
  </>
}

function CTabs({ cur }) {
  const { up } = useStore()
  return <div className="tab">{[['home', 'Home', 'home'], ['schedule', 'Schedule', 'cal'], ['results', 'Results', 'file'], ['settings', 'Settings', 'settings']].map(([k, l, i]) =>
    <button key={k} className={cur === k ? 'on' : ''} onClick={() => go(up, k)}><Icon n={i} s={28} />{l}</button>)}</div>
}

function Escalation() {
  const { s, up, toast } = useStore()
  const [nudge, setNudge] = useState(false)
  const D = s.doctor, n = s.test.overdueDays, st = stage(s)
  const dayName = k => shortDate(k).split(',')[0]
  const rows = [
    [0, 'bell', 'ok', `${dayName(0)} · push reminder`, 'Opened · chose "Remind me later"'],
    [D.d1, 'msg', 'nt', `${dayName(D.d1)} · push and text`, 'No response'],
    [D.d3, 'reader', 'wa', `${dayName(D.d3)} · text · reader light blinking`, 'No response'],
    [D.urgency, s.test.callPending ? 'phone' : 'phoneX', 'bd', `${dayName(D.urgency)} · call to Mom`, s.test.callPending ? 'Ringing now' : 'Missed · not answered'],
    [D.reasonDays, 'edit', 'bd', `${dayName(D.reasonDays)} · reason required`, s.test.reason ? `"${s.test.reason}"` : 'Waiting for her reason'],
  ].filter(r => r[0] <= n)
  return <>
    <AppBar left={<BackBtn label="Home" onClick={() => go(up, 'home')} />} right={st && <span className={`pill pm ${st === 'urgency' || st === 'reason' ? 's-bd' : 's-wa'}`}><Icon n="phone" s={16} />{st === 'urgency' ? 'Urgency stage' : st === 'reason' ? 'Reason required' : 'Reminders'}</span>} />
    <div className="ct" style={{ gap: 12 }}>
      {s.test.status !== 'overdue' ? <>
        <h1 className="h1p">Mom is on track.</h1><p className="bp">Nothing is overdue right now. Try the "Overdue" scenarios in the demo panel.</p>
      </> : <>
        <h1 className="h1p">Mom's test is {n} days late.</h1>
        <p className="mini" style={{ marginTop: -4 }}>Due Tue, Dec 1 · Now {s.clock}</p>
        <div className="card" style={{ padding: '14px 16px' }}>
          {rows.map((r, i) => <div key={i} className="li"><span className={`cb ${r[2]}`} style={{ width: 30, height: 30 }}><Icon n={r[1]} s={16} /></span><div className="sp"><div className="t1">{r[3]}</div><div className="t2">{r[4]}</div></div></div>)}
          {st === 'urgency' && !s.test.callPending && s.caretaker.prefs.urgency.call && <div className="li"><span className="cb in" style={{ width: 30, height: 30 }}><Icon n="phone" s={16} /></span><div className="sp"><div className="t1" style={{ color: 'var(--blue-d)' }}>Now · calling you</div><div className="t2">Because Mom didn't answer</div></div></div>}
        </div>
        <Btn kind="blu" size="md" icon="phone" style={{ height: 56, fontSize: 18 }} onClick={() => { up(d => log(d, 'caretaker', 'Sarah called Margaret.')); toast('Calling Mom… (simulated)') }}>Call Mom</Btn>
        <Btn kind="sec2" size="md" icon="users" style={{ height: 56, fontSize: 18 }} onClick={() => go(up, 'assist')}>Start the test with her</Btn>
        <Btn kind="sec2" size="md" icon="bell" style={{ height: 52, fontSize: 16 }} onClick={() => setNudge(true)}>Send her a nudge</Btn>
      </>}
    </div>
    {s.test.status === 'overdue' && <div className="ft" style={{ paddingTop: 6 }}><Btn kind="gst" size="md" style={{ fontSize: 16 }} onClick={() => { up(d => { notify(d, 'doctor', "Caretaker: Margaret can't test this week", 'Sarah Ellis flagged it from the caretaker app.', { to: 'dashboard' }); log(d, 'caretaker', "Sarah told Dr. Chen's office that Margaret can't test this week.") }); toast("Dr. Chen's office has been told.") }}>Tell Dr. Chen's office she can't test</Btn></div>}
    {nudge && <NudgeSheet onClose={() => setNudge(false)} />}
  </>
}

function AssistView() {
  const { s, up, toast } = useStore()
  const t = s.test
  const issue = s.patient.screen === 'assist' && ISSUES[t.issue] ? t.issue : null
  const I = issue && ISSUES[issue]
  const [checking, setChecking] = useState(false)
  const idx = ORDER.indexOf(t.step)
  const start = () => {
    up(d => {
      d.test.assisted = true
      if (d.test.status !== 'active') { d.test.status = 'active'; d.test.step = 'prep' }
      d.patient.screen = 'test'
      notify(d, 'patient', 'Sarah is helping with your test', 'Follow the steps on your screen.', { to: 'test' })
      log(d, 'caretaker', 'Sarah started an assisted test on Margaret’s phone.')
    })
    toast("Mom's phone now shows the guided test. Switch to Patient to do it.")
  }
  let body, foot
  if (t.status === 'saved' || t.status === 'qc_failed' || s.result.status === 'released') {
    body = <><h1 className="h1p">Mom finished her test.</h1><p className="bp">{momStatus(s).line}</p></>
    foot = <Btn size="md" icon="home" onClick={() => go(up, 'home')}>Back to home</Btn>
  } else if (t.status !== 'active' || !t.assisted) {
    body = <>
      <h1 className="h1p">Start a test with Mom.</h1>
      <p className="bp">Her phone will open the guided test. You'll see her step, her camera view and anything Assist notices, with what to say.</p>
      <div className="card" style={{ padding: 16 }}>
        {['She signs in with Face ID or her passcode', 'You follow along live here', 'Assist tells you how to coach her if something goes wrong'].map((x, i) => <div key={i} className="li"><span className="cb in" style={{ width: 30, height: 30, fontSize: 14, fontWeight: 700 }}>{i + 1}</span><div className="t1" style={{ fontWeight: 550 }}>{x}</div></div>)}
      </div>
    </>
    foot = <Btn size="md" kind="blu" icon="play" style={{ height: 58, fontSize: 18 }} onClick={start}>Start on Mom's phone</Btn>
  } else {
    const kind = issue ? 'assist' : t.step === 'finger' ? 'finger' : t.step === 'fill' ? 'fill' : t.step === 'insert' ? 'insert' : 'finger'
    body = <>
      <Steps n={5} cur={idx} />
      <div className="row2"><p className="k sp">Helping Mom · step {idx + 1} of 5</p><span className="mini" style={{ fontSize: 13 }}>{STEP_LABEL[t.step]}</span></div>
      <Cam kind={kind} p={{ issue, ok: false, detected: true, level: .5, back: s.toggles.upsideDown }} height={196} who="Mom's camera" />
      {I ? <>
        <div className="card" style={{ padding: '14px 16px' }}><p className="mini" style={{ fontWeight: 650, color: 'var(--wa)' }}>What Assist sees</p><p style={{ fontSize: 17, fontWeight: 650, marginTop: 4, lineHeight: 1.35 }}>{I.seen}</p><p className="mini" style={{ fontSize: 13, marginTop: 4 }}>Assist use {Math.max(1, t.assistUses)} · checked just now</p></div>
        <div className="card" style={{ padding: '14px 16px', background: 'var(--b50)', borderColor: 'var(--b100)' }}><p className="mini" style={{ fontWeight: 650, color: 'var(--blue-d)' }}>Say this to Mom</p><p style={{ fontSize: 19, fontWeight: 650, marginTop: 4, lineHeight: 1.35 }}>{I.say}</p></div>
        <Btn kind="sec2" size="md" icon="play" style={{ fontSize: 15, height: 48 }} onClick={() => { up(d => notify(d, 'patient', 'Sarah sent you a video', I.seg, { to: 'assist' })); toast('Clip sent to Mom’s phone') }}>Play {I.seg.split('·')[1].trim()} on her phone</Btn>
      </> : <div className="card" style={{ padding: '14px 16px' }}><p className="mini" style={{ fontWeight: 650 }}>Going well</p><p style={{ fontSize: 17, fontWeight: 600, marginTop: 4 }}>{STEP_LABEL[t.step]}. Nothing needs fixing.</p><p className="mini" style={{ fontSize: 13, marginTop: 6 }}>Tip: turn on "Cartridge goes in upside down" in the demo panel to see coaching.</p></div>}
    </>
    foot = I ? <><Btn size="md" icon="refresh" disabled={checking} style={{ height: 56 }} onClick={() => { setChecking(true); setTimeout(() => { setChecking(false); up(d => { if (issue === 'upside') d.toggles.upsideDown = false; if (issue === 'fill') d.toggles.lowBlood = false; d.test.issue = null; d.test.helpRequested = false; d.patient.screen = 'test'; d.test.step = I.from; log(d, 'caretaker', 'Sarah coached Margaret; Assist re-check passed.') }); toast('Fixed. Mom is back on her test.') }, 1400) }}>{checking ? 'Checking…' : 'She fixed it · check again'}</Btn>
      <Btn kind="gst" size="md" style={{ fontSize: 16, height: 40 }} onClick={() => toast('Calling Ilytica support… (simulated)')}>Talk to Ilytica support</Btn></>
      : <Btn kind="sec2" size="md" icon="video" onClick={() => toast('Video call with Mom… (simulated)')}>Video call Mom</Btn>
  }
  return <>
    <AppBar left={<BackBtn label="Home" onClick={() => go(up, 'home')} />} right={<span className="pill pm s-in"><Icon n="spark" s={16} />Ilytica Assist</span>} />
    <div className="ct" style={{ gap: 12 }}>{body}</div>
    <div className="ft" style={{ paddingTop: 8, gap: 10 }}>{foot}</div>
  </>
}

function Schedule() {
  const { s, up, toast } = useStore()
  const [kind, setKind] = useState('visit')
  const [date, setDate] = useState('2027-01-08')
  const [time, setTime] = useState('14:00')
  const [rem, setRem] = useState(true)
  const add = () => {
    const dt = new Date(date + 'T' + time)
    if (isNaN(dt)) return
    up(d => {
      d.caretaker.appts.push({ id: 'n' + Date.now(), day: dt.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(), date: dt.getDate(), mon: dt.toLocaleDateString('en-US', { month: 'short' }), title: kind === 'visit' ? 'Doctor visit' : kind === 'test' ? 'Blood test at home' : 'Appointment', sub: `${dt.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} · ${dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}${rem ? ' · reminders on' : ''}`, kind, isNew: true })
      log(d, 'caretaker', `Sarah added an appointment for ${dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}.`)
      if (rem) notify(d, 'patient', 'New appointment added', `Sarah added a ${kind === 'visit' ? 'doctor visit' : 'test'} on ${dt.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}.`, { to: 'home' })
    })
    toast('Appointment added')
  }
  return <>
    <AppBar left={<span className="wm">Schedule</span>} right={null} />
    <div className="ct" style={{ gap: 12 }}>
      <div className="card" style={{ padding: '14px 16px' }}>
        <div className="lst">{s.caretaker.appts.map(a => <div key={a.id} className="li"><span className="dbx" style={a.kind === 'visit' ? { background: 'var(--vs50)' } : null}><small style={a.kind === 'visit' ? { color: 'var(--vs)' } : null}>{a.day}</small><b>{a.date}</b></span><div className="sp"><div className="t1">{a.title}</div><div className="t2">{a.sub}</div></div>{a.isNew && <span className="pill ps s-in">New</span>}
          <button aria-label="Remove" style={{ color: 'var(--ink3)' }} onClick={() => up(d => { d.caretaker.appts = d.caretaker.appts.filter(x => x.id !== a.id) })}><Icon n="x" s={18} /></button></div>)}</div>
      </div>
      <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <p style={{ fontSize: 17, fontWeight: 700 }}>New appointment</p>
        <Seg options={[['visit', 'Doctor visit'], ['test', 'Home test'], ['other', 'Other']]} value={kind} onChange={setKind} itemStyle={{ height: 38, fontSize: 15 }} style={{ padding: 3 }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <input className="inp" type="date" value={date} onChange={e => setDate(e.target.value)} aria-label="Date" />
          <input className="inp" type="time" value={time} onChange={e => setTime(e.target.value)} aria-label="Time" />
        </div>
        <div className="row2"><span style={{ fontSize: 16, fontWeight: 600 }} className="sp">Remind Mom and me the day before</span><Switch small on={rem} onChange={setRem} label="Reminders" /></div>
        <Btn size="md" icon="plus" onClick={add}>Add appointment</Btn>
      </div>
    </div>
    <CTabs cur="schedule" />
  </>
}

function Results() {
  const { s, up } = useStore()
  const rel = s.result.status === 'released'
  return <>
    <AppBar left={<span className="wm">Results</span>} right={null} />
    <div className="ct" style={{ gap: 12 }}>
      {!rel && s.test.status === 'saved' && <div className="card row2" style={{ background: 'var(--b50)', borderColor: 'var(--b100)', padding: '14px 16px' }}><Icon n="clock" s={24} style={{ color: 'var(--blue)' }} /><p className="mini">Dec 1 test is with Dr. Chen.</p></div>}
      {[rel && [s.result.decision, 'Dec 1', true], ['none', 'Nov 17'], ['none', 'Nov 7'], ['none', 'Oct 6']].filter(Boolean).map(([dec, date, cur], i) => { const D = DECISIONS[dec]; return <button key={i} className="card row2" style={{ padding: '14px 16px' }} onClick={() => go(up, cur ? 'result' : 'oldresult')}>
        <span className={`ri ${D.cls}`} style={{ width: 40, height: 40 }}><Icon n={D.icon} s={22} /></span><div className="sp"><div className="t1">{D.label}</div><div className="t2">Test from {date} · Dr. Chen</div></div><Icon n="chevR" s={22} style={{ color: 'var(--blue)' }} /></button> })}
    </div>
    <CTabs cur="results" />
  </>
}

function Result({ old }) {
  const { s, up, toast } = useStore()
  const [msgOpen, setMsgOpen] = useState(false)
  const [msg, setMsg] = useState('')
  const rel = s.result.status === 'released' && !old
  useEffect(() => { if (rel && !s.result.seenCaretaker) up(d => { d.result.seenCaretaker = true; log(d, 'caretaker', "Sarah opened Margaret's result.") }) }, [rel])
  const dec = rel ? s.result.decision : 'none', D = DECISIONS[dec], T = TONE[D.tone]
  const n = rel ? 9 : 8
  const rows = [['p-tau217', HISTORY.ptau, 'pg/mL', 2], ['NfL', HISTORY.nfl, 'pg/mL', 1], ['GFAP', HISTORY.gfap, 'pg/mL', 0], ['Aβ42/40', HISTORY.ab, '', 3]]
  return <>
    <AppBar left={<BackBtn label="Results" onClick={() => go(up, 'results')} />} right={null} />
    <div className="ct" style={{ gap: 12 }}>
      <p className="k">Mom's test · {rel ? 'December 1' : 'November 17'}</p>
      <div className="card row2" style={{ gap: 14, background: T.bg, borderColor: T.bd, padding: 16 }}><span className="rbig" style={{ width: 64, height: 64, background: T.solid, color: '#fff' }}><Icon n={D.icon} s={36} /></span><div><p style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.25 }}>{rel ? D.patient.replace('Dr. Chen would like one more test', 'One more test requested') : 'No action needed'}</p><p className="mini" style={{ fontSize: 14 }}>Dr. Helen Chen · {rel ? 'Dec 1, ' + (s.result.releasedAt || '') : 'Nov 18'}</p></div></div>
      <div className="card" style={{ padding: '14px 16px' }}><p className="mini" style={{ fontWeight: 650 }}>Doctor's note</p><p style={{ fontSize: 16, marginTop: 4, lineHeight: 1.45 }}>"{rel ? s.result.message.replace(/ — Dr\. Chen$/, '') : 'Hi Margaret, your results look like your usual. Please keep your next test on December 1.'}"</p></div>
      {s.caretaker.quiz[4] !== 1 && <div className="card" style={{ padding: '12px 16px' }}>
        <p className="mini" style={{ fontWeight: 650, marginBottom: 2 }}>Compared with her own baseline</p>
        {rows.map(([l, arr, u, dp]) => { const v = arr[n - 1], hi = rel && l === 'p-tau217'; return <div key={l} className="li"><div className="sp"><div className="t1">{l}</div><div className="t2">{v.toFixed(dp)} {u}</div></div><Spark pts={arr.slice(0, n)} flag={hi} /><span className={`pill ps ${hi ? 's-wa' : 's-ok'}`}>{hi ? 'Above usual' : 'Usual range'}</span></div> })}
      </div>}
      <p className="mini" style={{ fontSize: 13 }}>This test alone does not diagnose Alzheimer's disease.</p>
    </div>
    <div className="ft" style={{ paddingTop: 6 }}><Btn kind="sec2" size="md" icon="msg" onClick={() => setMsgOpen(true)}>Message Dr. Chen's office</Btn></div>
    {msgOpen && <Sheet onClose={() => setMsgOpen(false)}>
      <p style={{ fontSize: 20, fontWeight: 700 }}>Message Dr. Chen's office</p>
      <textarea className="inp" style={{ minHeight: 100, padding: 12 }} placeholder="e.g. Can Mom do the repeat test on Dec 9 instead?" value={msg} onChange={e => setMsg(e.target.value)} />
      <Btn size="md" icon="send" disabled={!msg.trim()} onClick={() => { up(d => { notify(d, 'doctor', 'Message from Sarah Ellis (caretaker)', msg.trim(), { to: 'dashboard' }); log(d, 'caretaker', 'Sarah messaged Dr. Chen’s office.') }); setMsgOpen(false); setMsg(''); toast('Sent to Dr. Chen’s office') }}>Send</Btn>
    </Sheet>}
  </>
}

function Settings() {
  const { s, up, toast } = useStore()
  const P = s.caretaker.prefs
  const rows = [['due', 'Test due', 'Day 0'], ['notStarted', 'Not started', `Day ${s.doctor.d1}–${s.doctor.urgency - 1}`], ['urgency', 'Urgency stage', `Day ${s.doctor.urgency}+ · Dr. Chen sets this`], ['redo', 'Test needs redo', 'Error or quality check'], ['result', 'Result released', 'After Dr. Chen signs']]
  return <>
    <AppBar left={<span className="wm">Settings</span>} right={null} />
    <div className="ct" style={{ gap: 12 }}>
      <h1 className="h1p">Alerts about Mom</h1>
      <p className="mini" style={{ marginTop: -6 }}>Set from your quiz answers. Change any alert.</p>
      <div className="card" style={{ padding: '4px 16px 8px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 50px 50px 50px', gap: 6, padding: '10px 0 8px', fontSize: 13, fontWeight: 650, color: 'var(--ink3)', textAlign: 'center' }}><span style={{ textAlign: 'left' }}>When</span><span>Push</span><span>Text</span><span>Call</span></div>
        {rows.map(([k, t, sub]) => <div key={k} style={{ display: 'grid', gridTemplateColumns: '1fr 50px 50px 50px', gap: 6, alignItems: 'center', padding: '10px 0', borderTop: '1px solid var(--ln)' }}>
          <div><div style={{ fontSize: 16, fontWeight: 650 }}>{t}</div><div className="mini" style={{ fontSize: 13 }}>{sub}</div></div>
          {['push', 'text', 'call'].map(c => <span key={c} style={{ justifySelf: 'center' }}><Switch small on={P[k][c]} label={`${t} ${c}`} onChange={v => up(d => { d.caretaker.prefs[k][c] = v })} /></span>)}
        </div>)}
      </div>
      <div className="card row2" style={{ padding: '14px 16px' }}><Icon n="clock" s={22} style={{ color: 'var(--ink3)' }} /><div className="sp"><div style={{ fontSize: 16, fontWeight: 650 }}>Quiet hours</div><div className="mini" style={{ fontSize: 13 }}>10 PM – 7 AM</div></div><Switch small on={P.quiet} onChange={v => up(d => { d.caretaker.prefs.quiet = v })} label="Quiet hours" /></div>
      <p className="mini" style={{ fontWeight: 650 }}>App view</p>
      <Seg options={[['simple', 'Simple'], ['detailed', 'Detailed']]} value={s.caretaker.view} onChange={v => up(d => { d.caretaker.view = v })} />
      <Btn kind="sec2" size="md" icon="refresh" onClick={() => go(up, 'quiz')}>Retake the involvement quiz</Btn>
    </div>
    <CTabs cur="settings" />
  </>
}

export default function CaretakerApp({ full }) {
  const { s, up } = useStore()
  const c = s.caretaker
  const sc = !c.onboarded ? 'quiz' : c.screen
  const screen = { quiz: <Quiz />, home: <Home />, escalation: <Escalation />, assist: <AssistView />, schedule: <Schedule />, results: <Results />, result: <Result />, oldresult: <Result old />, settings: <Settings /> }[sc] || <Home />
  return <Phone full={full} className="cg">
    {screen}
    <Banner role="caretaker" onOpen={n => n.to && up(d => { d.caretaker.screen = d.caretaker.onboarded || n.to === 'quiz' ? n.to : 'quiz' })} />
  </Phone>
}
