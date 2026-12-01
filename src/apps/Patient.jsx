import React, { useEffect, useState } from 'react'
import { useStore, notify, log, stage, fmtDate, HISTORY } from '../store.jsx'
import { Icon, Btn, Steps, Check, Choice, Seg, Switch, DECISIONS, TONE } from '../components/ui.jsx'
import { Phone, AppBar, Wordmark, BackBtn, HelpBtn, Banner, Sheet, buzz } from '../components/phone.jsx'
import { ReaderArt } from '../components/art.jsx'
import { TestFlow, Assist, Handoff, ErrorScreen, After, QcFail } from './PatientTest.jsx'

const go = (up, screen) => up(d => { d.patient.screen = screen })

/* ---------- onboarding ---------- */
function Onboarding() {
  const { s, up } = useStore()
  const st = s.patient.onbStep
  const next = () => up(d => { d.patient.onbStep++ })
  const [face, setFace] = useState('idle')
  const [pair, setPair] = useState('search')
  useEffect(() => { if (st === 2) { setPair('search'); const t = setTimeout(() => setPair('found'), 2200); return () => clearTimeout(t) } }, [st])
  const back = st > 0 ? <BackBtn onClick={() => up(d => { d.patient.onbStep-- })} /> : <Wordmark />
  const finish = (link) => up(d => {
    d.patient.onboarded = true; d.patient.signedIn = true; d.patient.screen = 'home'; d.patient.caretakerLinked = link
    log(d, 'patient', `Margaret finished setup (${d.patient.view} view${link ? ', linked Sarah' : ''}).`)
    if (link) notify(d, 'caretaker', 'Margaret linked you as her caretaker', 'You can now get her test reminders and results.', { to: d.caretaker.onboarded ? 'home' : 'quiz' })
  })
  let body, foot
  if (st === 0) {
    body = <>
      <h1 className="h1p" style={{ marginTop: 20 }}>Welcome, Margaret.</h1>
      <p className="bp">Let's set up your app. It takes 4 short steps, and you only do it once.</p>
      <div className="anim" style={{ height: 230, background: '#fff', borderColor: 'var(--ln)' }}><ReaderArt /></div>
      <p className="cp">Your reader came in the box with your kit.</p>
    </>
    foot = <Btn right="arrR" onClick={next}>Let's start</Btn>
  }
  if (st === 1) {
    body = <>
      <p className="k">Setup · step 1 of 4</p>
      <h1 className="h1p">Unlock safely with your face.</h1>
      <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '26px 20px' }}>
        <div className={face === 'scan' ? 'scan' : ''} style={{ width: 132, height: 132, borderRadius: 32, background: face === 'done' ? 'var(--ok50)' : 'var(--b50)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: face === 'done' ? 'var(--ok)' : 'var(--blue)' }}><Icon n={face === 'done' ? 'check' : 'faceid'} s={84} /></div>
        <p className="h2p" style={{ textAlign: 'center' }}>{face === 'done' ? 'Face ID is ready' : face === 'scan' ? 'Hold still…' : 'Like your bank app'}</p>
        <p className="cp" style={{ textAlign: 'center' }}>If it doesn't work, you can always use a 4-number passcode.</p>
        <span className="sim">Simulated Face ID</span>
      </div>
    </>
    foot = face === 'done' ? <Btn right="arrR" onClick={next}>Continue</Btn>
      : <Btn icon="faceid" disabled={face === 'scan'} onClick={() => { setFace('scan'); setTimeout(() => { setFace('done'); buzz() }, 1500) }}>Set up Face ID</Btn>
  }
  if (st === 2) {
    body = <>
      <Steps n={4} cur={1} /><p className="k">Setup · step 2 of 4</p>
      <h1 className="h1p">{pair === 'search' ? 'Looking for your reader…' : 'Is this your reader?'}</h1>
      <div className="anim" style={{ height: 230, background: '#fff', borderColor: 'var(--ln)', opacity: pair === 'search' ? .55 : 1 }}><ReaderArt /></div>
      {pair === 'found' ? <div className="card" style={{ textAlign: 'center', padding: 16 }}><p className="cp">Check that your reader shows</p><p style={{ fontSize: 46, fontWeight: 800, letterSpacing: '.12em', marginTop: 2 }}>0428</p></div>
        : <p className="bp">Keep the reader close to your phone and turn it on.</p>}
    </>
    foot = pair === 'found' ? <><Btn icon="check" onClick={next}>Yes, that's mine</Btn><Btn kind="sec2" size="lg2" onClick={() => setPair('search') || setTimeout(() => setPair('found'), 1800)}>No, look again</Btn></> : <Btn disabled>Searching…</Btn>
  }
  if (st === 3) {
    const v = s.patient.view
    body = <>
      <Steps n={4} cur={2} /><p className="k">Setup · step 3 of 4</p>
      <h1 className="h1p">How should your app look?</h1>
      {[['simple', 'Simple', 'One big button. Just today’s test.'], ['detailed', 'Detailed', 'Calendar, past tests and history.']].map(([k, t, d]) =>
        <button key={k} className="card" onClick={() => up(x => { x.patient.view = k })} style={{ display: 'flex', gap: 16, padding: 18, border: v === k ? '2.5px solid var(--blue)' : '2px solid var(--ln2)', background: v === k ? 'var(--b50)' : '#fff' }}>
          <div><div className="row2" style={{ gap: 10 }}><span className="rd" style={v === k ? { border: '8px solid var(--blue)' } : null} /><span className="h2p" style={{ fontSize: 24 }}>{t}</span></div>
            <p className="cp" style={{ marginTop: 8 }}>{d}</p>{k === 'simple' && <span className="pill ps s-in" style={{ marginTop: 10 }}>Recommended</span>}</div>
        </button>)}
      <p className="cp">You can change this any time in Settings.</p>
    </>
    foot = <Btn right="arrR" onClick={next}>Continue</Btn>
  }
  if (st === 4) {
    body = <>
      <Steps n={4} cur={3} /><p className="k">Setup · step 4 of 4</p>
      <h1 className="h1p">Sarah wants to help with your tests.</h1>
      <div className="card row2" style={{ gap: 16 }}><span className="av" style={{ width: 60, height: 60, fontSize: 22, background: 'var(--blue)' }}>SE</span><div><div className="h2p" style={{ fontSize: 23 }}>Sarah Ellis</div><p className="cp">Your daughter</p></div></div>
      <div className="card" style={{ padding: '16px 20px' }}>
        <p className="ct1" style={{ marginBottom: 6 }}>If you say yes, Sarah can:</p>
        <Check state="ok" icon="bell" title="Get your test reminders" />
        <Check state="ok" icon="eye" title="See your doctor's results" />
        <Check state="ok" icon="user" title="Start a test with you" />
      </div>
    </>
    foot = <><Btn icon="check" onClick={() => finish(true)}>Yes, link Sarah</Btn><Btn kind="sec2" size="lg2" onClick={() => finish(false)}>Not now</Btn></>
  }
  return <>
    <AppBar left={back} right={<HelpBtn onClick={() => { }} />} />
    <div className="ct">{body}</div>
    <div className="ft">{foot}</div>
  </>
}

/* ---------- sign-in ---------- */
function SignIn() {
  const { s, up } = useStore()
  const [mode, setMode] = useState('face')
  const [face, setFace] = useState('idle')
  const [code, setCode] = useState('')
  const done = () => up(d => {
    d.patient.signedIn = true
    if (d.test.status === 'overdue' && d.patient.screen === 'home') d.patient.screen = 'takeover'
    log(d, 'patient', `Margaret signed in with ${mode === 'face' ? 'Face ID' : 'her passcode'}.`)
  })
  useEffect(() => { if (code.length === 4) { buzz(); const t = setTimeout(done, 300); return () => clearTimeout(t) } }, [code])
  if (mode === 'pin') return <>
    <AppBar left={<BackBtn onClick={() => { setMode('face'); setCode('') }} />} right={<HelpBtn />} />
    <div className="ct" style={{ alignItems: 'center', gap: 14 }}>
      <h1 className="h1p" style={{ textAlign: 'center', marginTop: 4 }}>Enter your<br />4-number passcode</h1>
      <p className="cp" style={{ textAlign: 'center' }}>Demo: any 4 numbers work.</p>
      <div style={{ display: 'flex', gap: 22, margin: '8px 0' }}>{[0, 1, 2, 3].map(i => <i key={i} style={{ width: 26, height: 26, borderRadius: '50%', background: i < code.length ? 'var(--navy)' : 'transparent', border: '3px solid var(--navy)' }} />)}</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,96px)', gap: 14 }}>
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'face', '0', 'del'].map(k => k === 'face'
          ? <button key={k} className="btn gst key" aria-label="Use Face ID" onClick={() => setMode('face')}><Icon n="faceid" s={32} /></button>
          : k === 'del' ? <button key={k} className="btn gst key" style={{ fontSize: 19 }} onClick={() => setCode(c => c.slice(0, -1))}>Delete</button>
            : <button key={k} className="btn sec2 key" onClick={() => setCode(c => (c + k).slice(0, 4))}>{k}</button>)}
      </div>
    </div>
    <div className="ft" />
  </>
  return <>
    <AppBar left={<Wordmark />} right={<HelpBtn />} />
    <div className="ct" style={{ gap: 18 }}>
      <p className="k">Welcome back</p>
      <h1 className="h1p">Hello, Margaret.</h1>
      <button className="card" onClick={() => { if (face !== 'idle') return; setFace('scan'); setTimeout(() => { setFace('ok'); buzz() }, 1400); setTimeout(done, 2000) }} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '26px 20px' }}>
        <div className={face === 'scan' ? 'scan' : ''} style={{ width: 132, height: 132, borderRadius: 32, background: face === 'ok' ? 'var(--ok50)' : 'var(--b50)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: face === 'ok' ? 'var(--ok)' : 'var(--blue)' }}><Icon n={face === 'ok' ? 'check' : 'faceid'} s={84} /></div>
        <div className="h2p" style={{ textAlign: 'center' }}>{face === 'ok' ? 'Unlocked' : face === 'scan' ? 'Hold still…' : 'Look at your phone'}</div>
        <p className="bp" style={{ textAlign: 'center' }}>Hold it in front of your face, like a mirror.</p>
        <span className="sim">Simulated Face ID</span>
      </button>
      <div className="row2 cp" style={{ gap: 10 }}><Icon n="shield" s={28} style={{ color: 'var(--ok)' }} />Only you and people you choose can see your health information.</div>
    </div>
    <div className="ft">
      <Btn icon="faceid" disabled={face !== 'idle'} onClick={() => { setFace('scan'); setTimeout(() => { setFace('ok'); buzz() }, 1400); setTimeout(done, 2000) }}>Unlock with Face ID</Btn>
      <Btn kind="sec2" size="lg2" icon="lock" onClick={() => setMode('pin')}>Use my passcode</Btn>
    </div>
  </>
}

/* ---------- escalation call ---------- */
function Call() {
  const { s, up, toast } = useStore()
  const [ans, setAns] = useState(false)
  const n = s.test.overdueDays
  const end = (fn) => up(d => { d.test.callPending = false; fn(d) })
  if (!ans) return <div className="overlay" style={{ background: '#0F2233', color: '#fff' }}>
    <div style={{ height: 46 }} />
    <div style={{ textAlign: 'center', marginTop: 40, padding: '0 24px' }}>
      <span className="sim" style={{ background: 'rgba(255,255,255,.14)', color: '#fff', borderColor: 'rgba(255,255,255,.4)' }}>Simulated call</span>
      <p style={{ fontSize: 18, opacity: .8, marginTop: 22 }}>Automated call</p>
      <p style={{ fontSize: 38, fontWeight: 720, marginTop: 4, lineHeight: 1.15 }}>ilytica care line</p>
      <p style={{ fontSize: 20, opacity: .8, marginTop: 8 }}>About your blood test</p>
    </div>
    <div style={{ position: 'relative', margin: '40px auto 0', width: 110, height: 110 }}>
      <span className="ring" style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '3px solid rgba(255,255,255,.5)' }} />
      <span style={{ position: 'absolute', inset: 15, borderRadius: '50%', background: 'rgba(255,255,255,.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon n="phone" s={36} /></span>
    </div>
    <p style={{ opacity: .75, fontSize: 17, textAlign: 'center', margin: '28px 28px 0', lineHeight: 1.4 }}>No answer within {s.doctor.careHours} hours? We'll call Sarah.</p>
    <div style={{ marginTop: 'auto', padding: '0 52px 70px', display: 'flex', justifyContent: 'space-between', textAlign: 'center', fontSize: 18, fontWeight: 600 }}>
      <button onClick={() => { end(d => { log(d, 'patient', 'Margaret declined the care-line call.'); notify(d, 'caretaker', "We're calling you about Mom", `She missed the care-line call. Her test is ${n} days late.`, { to: 'escalation', urgent: true }) }); toast('Call declined. Sarah will be called next.') }}>
        <span style={{ width: 84, height: 84, borderRadius: '50%', background: '#D93A2E', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}><Icon n="phoneX" s={40} /></span>Later</button>
      <button onClick={() => setAns(true)}>
        <span style={{ width: 84, height: 84, borderRadius: '50%', background: '#2F9A5A', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}><Icon n="phone" s={40} /></span>Answer</button>
    </div>
  </div>
  return <div className="overlay" style={{ background: '#0F2233', color: '#fff' }}>
    <div style={{ height: 46 }} />
    <div style={{ padding: '30px 24px 0', textAlign: 'center' }}><p style={{ fontSize: 18, opacity: .8 }}>ilytica care line · 0:12</p></div>
    <div style={{ margin: '24px 20px 0', background: 'rgba(255,255,255,.1)', border: '1px solid rgba(255,255,255,.18)', borderRadius: 24, padding: 20 }}>
      <p style={{ fontSize: 16, fontWeight: 650, opacity: .75 }}>You're hearing</p>
      <p style={{ fontSize: 22, lineHeight: 1.45, marginTop: 8 }}>"Hello Margaret. Your blood test is {n} days late. Press 1 and I'll guide you now, or press 2 to call Sarah."</p>
    </div>
    <div style={{ marginTop: 'auto', padding: '0 24px 60px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Btn kind="okb" onClick={() => end(d => { d.patient.screen = 'test'; d.test.step = 'prep'; d.test.status = 'active'; log(d, 'patient', 'Margaret answered the care-line call and pressed 1 (start now).') })}>1 · Guide me now</Btn>
      <Btn kind="sec2" size="lg2" onClick={() => { end(d => { log(d, 'patient', 'Margaret pressed 2 (call Sarah).'); notify(d, 'caretaker', 'Mom asked you to call her', 'About her blood test, now ' + n + ' days late.', { to: 'escalation', urgent: true }) }); toast('Connecting to Sarah… (simulated)') }}>2 · Call Sarah</Btn>
    </div>
  </div>
}

/* ---------- overdue takeover and reason ---------- */
function Takeover() {
  const { s, up, toast } = useStore()
  const st = stage(s), n = s.test.overdueDays
  const urgent = st === 'urgency' || st === 'reason'
  return <>
    <AppBar left={<Wordmark />} right={<HelpBtn onClick={() => go(up, 'help')} />} />
    <div className="ct" style={{ gap: 16 }}>
      <span className={`pill pl ${st === 'reason' ? 's-bd' : 's-wa'}`} style={{ alignSelf: 'flex-start' }}><Icon n="alert" s={20} />{n} days late</span>
      <h1 className="h1p">Let's do your test now. I'll guide you.</h1>
      {urgent && <div className="anim" style={{ height: 200, background: '#FFF9EE', borderColor: 'var(--wa100)' }}><ReaderArt blink /></div>}
      {urgent && <p className="bp">Your reader's light is blinking so you can find it.</p>}
      {s.patient.caretakerLinked && <div className="card row2" style={{ gap: 12, padding: '14px 16px' }}><Icon n="phone" s={28} style={{ color: 'var(--ink3)' }} /><p className="cp" style={{ fontSize: 17 }}>If you can't start today, we'll call Sarah.</p></div>}
    </div>
    <div className="ft">
      <Btn icon="play" onClick={() => up(d => { d.test.status = 'active'; d.test.step = 'prep'; d.patient.screen = 'test'; log(d, 'patient', `Margaret started her test (${n} days late) from live instruction mode.`) })}>Start now</Btn>
      <Btn kind="sec2" size="lg2" icon="clock" onClick={() => {
        if (st === 'reason') return go(up, 'reason')
        up(d => {
          d.test.snoozes++; d.patient.screen = 'home'
          log(d, 'patient', 'Margaret chose "Remind me in 1 hour".')
          if (d.caretaker.prefs.notStarted.push) notify(d, 'caretaker', 'Mom snoozed her test', `"Remind me in 1 hour" · ${n} days late`, { to: 'escalation' })
        }); toast("Okay. I'll remind you in 1 hour.")
      }}>{st === 'reason' ? 'Do it later' : 'Remind me in 1 hour'}</Btn>
    </div>
  </>
}

function Reason() {
  const { s, up, toast } = useStore()
  const [pick, setPick] = useState(null)
  const [typed, setTyped] = useState('')
  const opts = ["I don't feel well", "I don't have my kit", "I'm away from home", 'The test is too hard']
  const reason = pick === 'other' ? typed.trim() : pick
  return <>
    <AppBar left={<BackBtn onClick={() => go(up, 'takeover')} />} right={<HelpBtn onClick={() => go(up, 'help')} />} />
    <div className="ct" style={{ gap: 14 }}>
      <span className="pill pl s-bd" style={{ alignSelf: 'flex-start' }}><Icon n="alert" s={20} />{s.test.overdueDays} days late</span>
      <h1 className="h1p" style={{ fontSize: 31 }}>Can you tell us why you'll do it later?</h1>
      <p className="cp">Dr. Chen's team will see your answer.</p>
      {opts.map(o => <Choice key={o} on={pick === o} onClick={() => setPick(o)}>{o}</Choice>)}
      <Choice on={pick === 'other'} onClick={() => setPick('other')}><span style={{ color: pick === 'other' ? 'inherit' : 'var(--ink3)', fontWeight: 500 }}>Something else</span></Choice>
      {pick === 'other' && <textarea autoFocus className="inp" style={{ minHeight: 90, padding: 14, fontSize: 19, borderRadius: 16 }} placeholder="Type your reason" value={typed} onChange={e => setTyped(e.target.value)} />}
    </div>
    <div className="ft">
      <Btn icon="send" disabled={!reason} onClick={() => {
        up(d => {
          d.test.reason = reason; d.test.snoozes++; d.patient.screen = 'home'
          log(d, 'patient', `Margaret gave a reason to snooze: "${reason}".`)
          notify(d, 'doctor', 'Reason given: Margaret Ellis', `"${reason}" · ${d.test.overdueDays} days overdue`, { to: 'dashboard' })
          notify(d, 'caretaker', 'Mom told us why she’s waiting', `"${reason}"`, { to: 'escalation' })
        }); toast('Thank you. Dr. Chen’s team will see this.')
      }}>Send my reason</Btn>
    </div>
  </>
}

/* ---------- help hub ---------- */
function Help() {
  const { s, up, toast } = useStore()
  const inTest = s.test.status === 'active'
  return <>
    <AppBar left={<BackBtn onClick={() => go(up, inTest ? 'test' : 'home')} />} right={null} />
    <div className="ct">
      <h1 className="h1p">How can we help?</h1>
      <button className="card row2" style={{ gap: 14, borderColor: 'var(--b200)', background: 'var(--b50)' }} onClick={() => up(d => { d.test.issue = d.test.step === 'fill' ? 'fill' : d.test.step === 'finger' ? 'finger' : 'upside'; d.test.assistUses++; d.patient.screen = inTest ? 'assist' : 'test'; if (!inTest) { d.test.status = 'active'; d.test.step = 'prep' } })}>
        <span className="cb in" style={{ width: 52, height: 52 }}><Icon n="spark" s={28} /></span>
        <div className="sp"><p className="ct1">{inTest ? 'Check my setup with the camera' : 'Walk me through my test'}</p><p className="cp" style={{ fontSize: 16 }}>Ilytica Assist</p></div><Icon n="chevR" s={28} style={{ color: 'var(--blue)' }} />
      </button>
      {s.patient.caretakerLinked && <button className="card row2" style={{ gap: 14 }} onClick={() => { up(d => { notify(d, 'caretaker', 'Mom asked for help', inTest ? 'She’s in the middle of her test.' : 'She’d like a call about her test.', { to: inTest ? 'assist' : 'home', urgent: true }); log(d, 'patient', 'Margaret called Sarah for help.') }); toast('Calling Sarah… (simulated)') }}>
        <span className="cb nt" style={{ width: 52, height: 52 }}><Icon n="phone" s={26} /></span><div className="sp"><p className="ct1">Call Sarah</p><p className="cp" style={{ fontSize: 16 }}>Your daughter</p></div></button>}
      <button className="card row2" style={{ gap: 14 }} onClick={() => go(up, 'handoff')}>
        <span className="cb nt" style={{ width: 52, height: 52 }}><Icon n="user" s={26} /></span><div className="sp"><p className="ct1">Talk to a person</p><p className="cp" style={{ fontSize: 16 }}>Ilytica support · 7 AM – 9 PM</p></div></button>
      <button className="card row2" style={{ gap: 14 }} onClick={() => toast("Calling Dr. Chen's office… (simulated)")}>
        <span className="cb nt" style={{ width: 52, height: 52 }}><Icon n="steth" s={26} /></span><div className="sp"><p className="ct1">Call Dr. Chen's office</p><p className="cp" style={{ fontSize: 16 }}>About your health, not the device</p></div></button>
    </div>
  </>
}

/* ---------- home ---------- */
function statusOf(s) {
  const t = s.test, r = s.result
  if (r.status === 'released') return 'released'
  if (t.status === 'qc_failed') return 'qc'
  if (t.status === 'saved') return 'sent'
  if (t.status === 'active') return 'active'
  if (t.status === 'overdue') return 'overdue'
  return 'due'
}

function LastResult({ compact }) {
  const { s, up } = useStore()
  const r = s.result
  const rel = r.status === 'released'
  const D = DECISIONS[rel ? r.decision : 'none']
  return <button className="card row2" style={{ gap: 16, ...(rel && !r.seenPatient ? { borderColor: 'var(--blue)', borderWidth: 2 } : {}) }} onClick={() => go(up, 'result')}>
    <span className={`ri ${D.cls}`} style={{ width: compact ? 44 : 54, height: compact ? 44 : 54 }}><Icon n={D.icon} s={compact ? 24 : 32} /></span>
    <div className="sp"><p className="ct1">{rel ? (r.seenPatient ? D.patient : 'New result is ready') : 'Last result: no action needed'}</p><p className="cp">Dr. Chen · {rel ? 'Dec 1' : 'Nov 18'}</p></div>
    <Icon n="chevR" s={28} style={{ color: 'var(--blue)' }} />
  </button>
}

function MainAction() {
  const { s, up } = useStore()
  const st = statusOf(s)
  const start = () => up(d => { if (d.test.status !== 'active') { d.test.status = 'active'; d.test.step = 'prep'; log(d, 'patient', 'Margaret started her guided test.') } d.patient.screen = 'test' })
  if (st === 'due' || st === 'overdue') return <button className="btn pri" style={{ height: 96, fontSize: 28, borderRadius: 22 }} onClick={start}><Icon n="arrR" s={32} />Start my test</button>
  if (st === 'active') return <button className="btn pri" style={{ height: 96, fontSize: 28, borderRadius: 22 }} onClick={start}><Icon n="play" s={32} />Continue my test</button>
  if (st === 'qc') return <button className="btn dgb" style={{ height: 96, fontSize: 26, borderRadius: 22 }} onClick={() => go(up, 'qcfail')}><Icon n="refresh" s={32} />Redo my test</button>
  if (st === 'sent') return <button className="card row2" style={{ gap: 14, background: 'var(--b50)', borderColor: 'var(--b100)' }} onClick={() => go(up, 'after')}>
    <span className="cb in" style={{ width: 52, height: 52 }}><Icon n="check" s={28} /></span><div className="sp"><p className="ct1">Today's test is done</p><p className="cp" style={{ fontSize: 16 }}>{s.test.upload === 'offline' ? 'Saved on your reader' : 'With Dr. Chen for review'}</p></div><Icon n="chevR" s={28} style={{ color: 'var(--blue)' }} /></button>
  return null
}

function Home() {
  const { s, up } = useStore()
  const st = statusOf(s)
  const greeting = <h1 className="h1p" style={s.patient.view === 'detailed' ? { fontSize: 28 } : null}>Good morning, Margaret.</h1>
  const subtitle = { due: "It's time for your blood test.", overdue: `Your test is ${s.test.overdueDays} days late.`, active: "Let's finish your test.", sent: 'Nice work. Your part is done.', qc: 'Your test needs a redo.', released: 'Your doctor sent your result.' }[st]
  if (s.patient.view === 'simple') return <>
    <AppBar left={<Wordmark />} right={<HelpBtn onClick={() => go(up, 'help')} />} />
    <div className="ct" style={{ gap: 18 }}>
      <div>{greeting}<p className="bp" style={{ marginTop: 6 }}>{subtitle}</p></div>
      <MainAction />
      {(st === 'due' || st === 'overdue') && <div className="card"><div className="row2" style={{ gap: 10, color: 'var(--blue-d)' }}><Icon n="cal" s={28} /><span className="k" style={{ color: 'var(--blue-d)' }}>{st === 'due' ? 'Today, Tuesday Dec 1' : 'Was due Tuesday, Dec 1'}</span></div><p className="h2p" style={{ marginTop: 8 }}>{st === 'due' ? 'Any time before 6 PM' : 'Please do it today'}</p><p className="cp" style={{ marginTop: 4 }}>Takes about 15 minutes.</p></div>}
      <LastResult />
      <Btn kind="sec2" size="lg2" icon="help" onClick={() => go(up, 'help')}>I need help</Btn>
    </div>
    <div className="ft" style={{ paddingTop: 6, flexDirection: 'row' }}>
      <Btn kind="gst" size="lg2" icon="settings" style={{ flex: 1, fontSize: 19 }} onClick={() => go(up, 'settings')}>Settings</Btn>
    </div>
  </>
  return <>
    <AppBar left={<Wordmark />} right={<HelpBtn onClick={() => go(up, 'help')} />} />
    <div className="ct" style={{ gap: 12 }}>
      {greeting}
      <div className="card" style={{ padding: 18 }}>
        <div className="row2">{st === 'overdue' ? <span className="pill pm s-wa"><Icon n="alert" s={16} />{s.test.overdueDays} days late</span> : st === 'due' ? <span className="pill pm s-in"><Icon n="clock" s={16} />Due today</span> : st === 'sent' ? <span className="pill pm s-ok"><Icon n="check" s={16} />Done today</span> : st === 'qc' ? <span className="pill pm s-bd"><Icon n="refresh" s={16} />Redo needed</span> : st === 'released' ? <span className="pill pm s-ok"><Icon n="file" s={16} />Result ready</span> : <span className="pill pm s-in"><Icon n="play" s={16} />In progress</span>}
          <span className="sp" /><span className="cp" style={{ fontSize: 16 }}>Before 6 PM</span></div>
        <p className="h2p" style={{ marginTop: 8, fontSize: 23 }}>Blood test 9 of 12</p>
        <div style={{ marginTop: 12 }}><MainAction /></div>
      </div>
      <div className="card" style={{ padding: '16px 18px' }}>
        <div className="row2"><p className="ct1 sp" style={{ fontSize: 18 }}>Tests done on time</p><b style={{ fontSize: 20 }}>{st === 'sent' || st === 'released' ? '9 of 9' : '8 of 8'}</b></div>
        <div className="cells" style={{ marginTop: 10, gap: 6 }}>{Array.from({ length: 9 }, (_, i) => <i key={i} className={i === 6 ? 'l' : i === 8 && !(st === 'sent' || st === 'released') ? 'f' : ''} style={{ width: 28, height: 12 }} />)}</div>
        <p className="cp" style={{ fontSize: 15, marginTop: 8 }}>Nov 7 was 4 days late</p>
      </div>
      <LastResult compact />
    </div>
    <PTabs cur="home" />
  </>
}

function PTabs({ cur }) {
  const { up } = useStore()
  return <div className="tab">{[['home', 'Home', 'home'], ['schedule', 'Schedule', 'cal'], ['results', 'Results', 'file'], ['settings', 'Settings', 'settings']].map(([k, l, i]) =>
    <button key={k} className={cur === k ? 'on' : ''} onClick={() => go(up, k)}><Icon n={i} s={28} />{l}</button>)}</div>
}

function Schedule() {
  const { s, up } = useStore()
  const rep = s.result.status === 'released' && s.result.decision === 'repeat'
  const cells = Array.from({ length: 35 }, (_, i) => i - 1)
  return <>
    <AppBar left={<span className="wm">Schedule</span>} right={<HelpBtn onClick={() => go(up, 'help')} />} />
    <div className="ct">
      <div className="card" style={{ padding: '16px 18px' }}>
        <p className="ct1" style={{ fontSize: 18, marginBottom: 10 }}>December</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,minmax(0,1fr))', gap: 6, textAlign: 'center', fontSize: 16, color: 'var(--ink3)', fontWeight: 600 }}>
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((x, i) => <span key={i}>{x}</span>)}
          {cells.map(c => { const day = c + 1; if (day < 1 || day > 31) return <span key={c} />
            const test = day === 1 || day === 15 || day === 29, visit = day === 4, r = rep && day === 8
            return <span key={c} style={{ padding: '7px 0', borderRadius: 10, background: day === 1 ? 'var(--navy)' : visit ? 'var(--vs50)' : 'transparent', color: day === 1 ? '#fff' : visit ? 'var(--vs)' : test || r ? 'var(--blue-d)' : 'var(--ink2)', border: (test && day !== 1) || r ? '2px solid var(--blue)' : '2px solid transparent' }}>{day}</span> })}
        </div>
      </div>
      <div className="card" style={{ padding: '14px 18px' }}>
        {[['Tue, Dec 1', 'Blood test at home', 'Today'], rep && ['Tue, Dec 8', 'Repeat blood test', 'Asked by Dr. Chen'], ['Fri, Dec 4', 'Visit with Dr. Chen', '10:30 AM · Sarah is coming'], ['Tue, Dec 15', 'Blood test at home', 'Every 2 weeks']].filter(Boolean).map(([a, b, c], i) =>
          <div key={i} className="chk"><span className="cb in"><Icon n={b.includes('Visit') ? 'steth' : 'drop'} s={20} /></span><div><div className="ct1" style={{ fontSize: 19 }}>{b}</div><div className="ct2">{a} · {c}</div></div></div>)}
      </div>
    </div>
    <PTabs cur="schedule" />
  </>
}

function Results() {
  const { s, up } = useStore()
  const rel = s.result.status === 'released'
  const rows = [rel && [s.result.decision, 'Dec 1'], ['none', 'Nov 17'], ['none', 'Nov 7'], ['none', 'Oct 6']].filter(Boolean)
  return <>
    <AppBar left={<span className="wm">Results</span>} right={<HelpBtn onClick={() => go(up, 'help')} />} />
    <div className="ct">
      {!rel && s.test.status === 'saved' && <div className="card row2" style={{ background: 'var(--b50)', borderColor: 'var(--b100)' }}><Icon n="clock" s={28} style={{ color: 'var(--blue)' }} /><p className="cp">Dec 1 test is with Dr. Chen.</p></div>}
      {rows.map(([dec, date], i) => { const D = DECISIONS[dec]; return <button key={i} className="card row2" onClick={() => go(up, i === 0 && rel ? 'result' : 'oldresult')}>
        <span className={`ri ${D.cls}`} style={{ width: 48, height: 48 }}><Icon n={D.icon} s={26} /></span><div className="sp"><p className="ct1" style={{ fontSize: 19 }}>{D.patient}</p><p className="cp" style={{ fontSize: 16 }}>Test from {date}</p></div><Icon n="chevR" s={26} style={{ color: 'var(--blue)' }} /></button> })}
    </div>
    <PTabs cur="results" />
  </>
}

function Result({ old }) {
  const { s, up } = useStore()
  const [more, setMore] = useState(false)
  const rel = s.result.status === 'released' && !old
  useEffect(() => { if (rel && !s.result.seenPatient) up(d => { d.result.seenPatient = true; log(d, 'patient', 'Margaret opened her result.') }) }, [rel])
  const dec = rel ? s.result.decision : 'none'
  const D = DECISIONS[dec], T = TONE[D.tone]
  const msg = rel ? s.result.message.replace(/^Hi Margaret, /, '').replace(/ — Dr\. Chen$/, '') : 'Your results look like your usual. Please keep your next test on December 1.'
  const word = (k, i) => { const up2 = rel && k === 'ptau'; return up2 ? 'A little higher than usual' : 'Like your usual' }
  return <>
    <AppBar left={<BackBtn label="Back" onClick={() => go(up, s.patient.view === 'detailed' ? 'results' : 'home')} />} right={<HelpBtn onClick={() => go(up, 'help')} />} />
    <div className="ct" style={{ gap: 16 }}>
      <p className="k">Test from {rel ? 'December 1' : 'November 17'}</p>
      <div className="card" style={{ background: T.bg, borderColor: T.bd, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '26px 22px', gap: 12 }}>
        <span className="rbig" style={{ background: T.solid, color: '#fff' }}><Icon n={D.icon} s={56} /></span>
        <h1 className="h1p" style={{ color: T.fg, fontSize: D.patient.length > 22 ? 30 : 34 }}>{D.patient}</h1>
        <p className="bp" style={{ color: T.fg }}>{D.sub}</p>
      </div>
      <div className="card" style={{ padding: 18 }}><p className="k" style={{ fontSize: 16 }}>Note from Dr. Chen</p><p className="bp" style={{ marginTop: 6, fontSize: 20 }}>"{msg}"</p></div>
      {rel && dec === 'repeat' && <div className="card row2"><Icon n="cal" s={32} style={{ color: 'var(--blue)' }} /><div><p className="ct1">Added to your schedule</p><p className="cp">{fmtDate(s.result.repeatDays)}</p></div></div>}
      {more && <div className="card" style={{ padding: '14px 18px' }}>
        {[['p-tau217', 'ptau'], ['NfL', 'nfl'], ['GFAP', 'gfap'], ['Aβ42/40', 'ab']].map(([l, k], i) => <div key={k} className="chk"><span className={`cb ${rel && k === 'ptau' ? 'wa' : 'ok'}`}><Icon n={rel && k === 'ptau' ? 'flag' : 'check'} s={20} /></span><div><div className="ct1" style={{ fontSize: 19 }}>{l}</div><div className="ct2">{word(k, i)}</div></div></div>)}
      </div>}
    </div>
    <div className="ft">
      <Btn kind="sec2" size="lg2" right={more ? 'chevD' : 'chevR'} onClick={() => setMore(m => !m)}>{more ? 'Show less' : 'See more details'}</Btn>
      <p className="cp" style={{ textAlign: 'center', fontSize: 16 }}>This test alone does not diagnose Alzheimer's disease.</p>
    </div>
  </>
}

function Settings() {
  const { s, up, toast } = useStore()
  const p = s.patient
  const Row = ({ icon, t, k }) => <div className="card row2" style={{ padding: '14px 18px' }}><Icon n={icon} s={28} style={{ color: 'var(--ink3)' }} /><p className="ct1 sp" style={{ fontSize: 19 }}>{t}</p><Switch on={p[k]} onChange={v => up(d => { d.patient[k] = v })} label={t} /></div>
  return <>
    <AppBar left={p.view === 'simple' ? <BackBtn label="Home" onClick={() => go(up, 'home')} /> : <span className="wm">Settings</span>} right={<HelpBtn onClick={() => go(up, 'help')} />} />
    <div className="ct" style={{ gap: 12 }}>
      {p.view === 'simple' && <h1 className="h1p">Settings</h1>}
      <p className="k" style={{ fontSize: 16 }}>How the app looks</p>
      <Seg options={[['simple', 'Simple'], ['detailed', 'Detailed']]} value={p.view} onChange={v => up(d => { d.patient.view = v; log(d, 'patient', `Margaret switched to the ${v} view.`) })} />
      <p className="k" style={{ fontSize: 16, marginTop: 6 }}>Test guidance</p>
      <Row icon="vol" t="Read steps out loud" k="audio" />
      <Row icon="video" t="Show video" k="video" />
      <Row icon="book" t="Full walkthrough" k="walkthrough" />
      <p className="k" style={{ fontSize: 16, marginTop: 6 }}>People</p>
      <div className="card row2" style={{ padding: '14px 18px' }}><span className="av" style={{ width: 44, height: 44, background: 'var(--blue)' }}>SE</span><div className="sp"><p className="ct1" style={{ fontSize: 19 }}>Sarah Ellis</p><p className="cp" style={{ fontSize: 16 }}>{p.caretakerLinked ? 'Linked · sees reminders and results' : 'Not linked'}</p></div><Switch on={p.caretakerLinked} onChange={v => up(d => { d.patient.caretakerLinked = v; log(d, 'patient', v ? 'Margaret linked Sarah.' : 'Margaret unlinked Sarah.') })} label="Link Sarah" /></div>
      <Btn kind="sec2" size="lg2" icon="lock" onClick={() => { up(d => { d.patient.signedIn = false; d.patient.screen = 'home' }); toast('Signed out') }}>Sign out</Btn>
    </div>
    {p.view === 'detailed' && <PTabs cur="settings" />}
  </>
}

/* ---------- app ---------- */
export default function PatientApp({ full }) {
  const { s, up } = useStore()
  const p = s.patient
  let screen
  if (!p.onboarded) screen = <Onboarding />
  else if (!p.signedIn) screen = <SignIn />
  else screen = {
    home: <Home />, takeover: <Takeover />, reason: <Reason />, help: <Help />, test: <TestFlow />, assist: <Assist />, handoff: <Handoff />,
    error: <ErrorScreen />, after: <After />, qcfail: <QcFail />, result: <Result />, oldresult: <Result old />, results: <Results />,
    schedule: <Schedule />, settings: <Settings />,
  }[p.screen] || <Home />
  return <Phone full={full}>
    {screen}
    {p.onboarded && s.test.callPending && <Call />}
    {p.onboarded && !s.test.callPending && <Banner role="patient" onOpen={n => n.to && up(d => { d.patient.screen = n.to })} />}
  </Phone>
}
