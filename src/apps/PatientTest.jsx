import React, { useEffect, useRef, useState } from 'react'
import { useStore, notify, log } from '../store.jsx'
import { Icon, Btn, Steps, Check, Switch } from '../components/ui.jsx'
import { AppBar, BackBtn, HelpBtn, Cam, Sheet, useSpeak, buzz } from '../components/phone.jsx'
import { HowTo, Diagram, ReaderArt } from '../components/art.jsx'

const ORDER = ['prep', 'finger', 'fill', 'insert', 'analyze']
const SAY = {
  prep: 'Let’s get ready. Wash your hands with warm water, sit at a table with your reader, and open a new cartridge.',
  finger: 'Press your finger on the green circle and hold it still.',
  fill: 'Gently squeeze your finger and fill the cartridge to the blue line.',
  insert: 'Slide the cartridge into the reader, blue label up, until it clicks.',
  analyze: 'Your reader is reading your sample. Leave the cartridge in the reader.',
}

function MediaToggles() {
  const { s, up } = useStore()
  const p = s.patient
  return <div className="tgl">
    <button className={`tb ${p.audio ? 'on' : ''}`} aria-pressed={p.audio} onClick={() => up(d => { d.patient.audio = !d.patient.audio; if (!d.patient.audio && 'speechSynthesis' in window) window.speechSynthesis.cancel() })}><Icon n="vol" s={21} />Audio</button>
    <button className={`tb ${p.video ? 'on' : ''}`} aria-pressed={p.video} onClick={() => up(d => { d.patient.video = !d.patient.video; if (d.patient.video) d.patient.diagram = false })}><Icon n="video" s={21} />Video</button>
    <button className={`tb ${p.diagram ? 'on' : ''}`} aria-pressed={p.diagram} onClick={() => up(d => { d.patient.diagram = !d.patient.diagram; if (d.patient.diagram) d.patient.video = false })}><Icon n="image" s={21} />Diagram</button>
  </div>
}

function Guide({ step }) {
  const { s } = useStore()
  if (s.patient.video) return <div className="anim" style={{ height: 160 }}><HowTo step={step} /></div>
  if (s.patient.diagram) return <div className="anim" style={{ height: 230, background: '#fff', borderColor: 'var(--ln)' }}><Diagram step={step} /></div>
  return null
}

export function TestFlow() {
  const { s, up, toast } = useStore()
  const speak = useSpeak()
  const step = s.test.step
  const [stopAsk, setStopAsk] = useState(false)
  const [prep, setPrep] = useState([false, false, false])
  const [detected, setDetected] = useState(false)
  const [level, setLevel] = useState(0)
  const [holding, setHolding] = useState(false)
  const [lowTries, setLowTries] = useState(0)
  const [ins, setIns] = useState({ phase: 'aim', checks: ['nt', 'nt', 'nt'] })
  const [prog, setProg] = useState(0)
  const raf = useRef(0)

  const go = (st) => up(d => { d.test.step = st })
  useEffect(() => { speak(SAY[step]) }, [step])

  // finger detection (simulated)
  useEffect(() => {
    if (step !== 'finger') return
    setDetected(false)
    const t = setTimeout(() => { setDetected(true); buzz(80); speak('Good spot. Press next.') }, 2600)
    return () => clearTimeout(t)
  }, [step])

  // hold-to-fill
  const cap = s.toggles.lowBlood ? .62 : 1
  useEffect(() => {
    if (!holding) return
    let last = performance.now()
    const tick = (t) => {
      const dt = (t - last) / 1000; last = t
      setLevel(l => Math.min(cap, l + dt * .34))
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [holding, cap])
  const filled = level >= .86
  useEffect(() => { if (filled) { setHolding(false); buzz([80, 60, 80]); speak('That’s enough blood. Your reader turned green.') } }, [filled])
  const release = () => {
    if (!holding) return
    setHolding(false)
    if (s.toggles.lowBlood && level >= cap - .01) {
      const n = lowTries + 1; setLowTries(n)
      if (n === 1) speak('A little more blood. Gently squeeze from the bottom of your finger.')
      if (n >= 2) up(d => { d.patient.screen = 'error'; log(d, 'system', 'Reader error F-02: fill volume 24 of 40 µL after two tries.') })
    }
  }

  // insertion
  const slide = () => {
    setIns({ phase: 'checking', checks: ['spin', 'nt', 'nt'] })
    if (s.toggles.upsideDown) {
      setTimeout(() => setIns({ phase: 'bad', checks: ['bd', 'nt', 'nt'] }), 900)
      setTimeout(() => up(d => {
        d.test.issue = 'upside'; d.test.assistUses++; d.patient.screen = 'assist'
        log(d, 'system', 'Ilytica Assist: cartridge upside down at insertion (camera check).')
        if (d.test.assisted) notify(d, 'caretaker', 'Mom needs a hand', 'Assist sees the cartridge upside down.', { to: 'assist' })
      }), 1700)
      return
    }
    setTimeout(() => setIns({ phase: 'checking', checks: ['ok', 'spin', 'nt'] }), 700)
    setTimeout(() => setIns({ phase: 'checking', checks: ['ok', 'ok', 'spin'] }), 1400)
    setTimeout(() => { setIns({ phase: 'locked', checks: ['ok', 'ok', 'ok'] }); buzz([60, 40, 60]); speak('Click. Your cartridge is locked in.') }, 2200)
  }
  useEffect(() => { if (step === 'insert') setIns({ phase: 'aim', checks: ['nt', 'nt', 'nt'] }) }, [step, s.toggles.upsideDown])

  // analysis
  useEffect(() => {
    if (step !== 'analyze') return
    setProg(0)
    const iv = setInterval(() => setProg(p => {
      if (p >= 100) { clearInterval(iv); return 100 }
      return p + 2
    }), 110)
    return () => clearInterval(iv)
  }, [step])
  useEffect(() => {
    if (step === 'analyze' && prog >= 100) {
      up(d => {
        d.test.status = 'saved'; d.test.step = 'done'; d.patient.screen = 'after'
        d.test.upload = d.toggles.offline ? 'offline' : 'uploading'; d.test.wasOffline = d.toggles.offline
        log(d, 'patient', 'Margaret finished her test. Reader analysis complete.')
        if (d.caretaker.prefs.due.push) notify(d, 'caretaker', 'Mom finished her test', d.toggles.offline ? 'Saved on her reader until she’s back online.' : 'Sending it to Dr. Chen now.', { to: 'home' })
      })
    }
  }, [prog, step])

  const idx = ORDER.indexOf(step)
  const helpIssue = step === 'fill' ? 'fill' : step === 'finger' ? 'finger' : 'upside'
  const openAssist = () => up(d => { d.test.issue = helpIssue; d.test.assistUses++; d.patient.screen = 'assist' })

  let title, body, footer
  if (step === 'prep') {
    const items = ['Wash hands with warm water', 'Sit at a table with your reader', 'Open a new cartridge']
    title = 'Let’s get ready.'
    body = <>
      <Guide step="prep" />
      <div className="card" style={{ padding: '14px 18px' }}>
        {items.map((t, i) => <button key={i} className="chk" style={{ width: '100%' }} onClick={() => setPrep(p => p.map((v, j) => j === i ? !v : v))}>
          <span className={`cb ${prep[i] ? 'ok' : 'nt'}`}><Icon n={prep[i] ? 'check' : 'plus'} s={20} /></span>
          <span className="ct1" style={{ fontSize: 19, fontWeight: 600 }}>{t}</span>
        </button>)}
      </div>
      <p className="cp">Tap each one when it's done.</p>
    </>
    footer = <Btn icon="check" disabled={!prep.every(Boolean)} onClick={() => go('finger')}>I'm ready</Btn>
  }
  if (step === 'finger') {
    title = 'Press your finger on the green circle.'
    body = <>
      <Cam kind="finger" p={{ detected }} height={196} />
      <Guide step="finger" />
      <button className="cp" style={{ color: 'var(--blue)', fontWeight: 600, textAlign: 'left' }} onClick={openAssist}>It isn't finding my finger</button>
    </>
    footer = detected ? <Btn kind="okb" icon="check" onClick={() => go('fill')}>Good spot · Next</Btn> : <Btn disabled>Looking for your finger…</Btn>
  }
  if (step === 'fill') {
    title = filled ? 'That’s enough blood.' : 'Fill to the blue line.'
    body = <>
      <Cam kind="fill" p={{ level }} height={214} />
      {filled ? <div className="card" style={{ background: 'var(--ok50)', borderColor: 'var(--ok100)', padding: 18 }}>
        <div className="row2" style={{ gap: 12 }}><span className="cb ok" style={{ width: 44, height: 44 }}><Icon n="check" s={28} /></span><p className="h2p" style={{ fontSize: 24, color: '#1D5A36' }}>Filled to the line</p></div>
        <p className="cp" style={{ marginTop: 10, color: '#1D5A36' }}>Your reader turned green and buzzed too.</p>
      </div> : level > .02 ? <div className="card" style={{ background: 'var(--wa50)', borderColor: 'var(--wa100)', padding: 18 }}>
        <div className="row2" style={{ gap: 12 }}><Icon n="drop" s={32} style={{ color: 'var(--wa)' }} /><p className="h2p" style={{ fontSize: 24, color: '#6E4100' }}>{s.toggles.lowBlood && level >= cap - .01 ? 'A little more blood' : 'Keep going'}</p></div>
        <div className="bar" style={{ marginTop: 14 }}><i style={{ width: `${Math.min(100, level / .86 * 100)}%`, background: '#A13A32' }} /></div>
        <p className="cp" style={{ marginTop: 12, color: '#6E4100' }}>Gently squeeze from the bottom of your finger.</p>
      </div> : <Guide step="fill" />}
      {!filled && <button className="cp" style={{ color: 'var(--blue)', fontWeight: 600, textAlign: 'left' }} onClick={openAssist}>It won't fill</button>}
    </>
    footer = filled ? <Btn right="arrR" onClick={() => go('insert')}>Next: put it in the reader</Btn>
      : <button className="btn xl blu" style={{ touchAction: 'none' }}
        onPointerDown={e => { e.preventDefault(); setHolding(true) }} onPointerUp={release} onPointerLeave={release} onPointerCancel={release} onContextMenu={e => e.preventDefault()}>
        <Icon n="drop" s={28} />{holding ? 'Filling…' : 'Hold to fill'}</button>
  }
  if (step === 'insert') {
    const labels = [['Blue label faces up', null], ['Notch matches the slot', null], ['Click and buzz', "Push gently. Don't force it."]]
    title = ins.phase === 'locked' ? 'Locked in. Nice work.' : 'Slide it in until it clicks.'
    body = <>
      <Cam kind="insert" p={{ back: s.toggles.upsideDown, locked: ins.phase === 'locked' }} height={210} />
      <div className="card" style={{ padding: '16px 18px' }}>
        {labels.map(([t, sub], i) => <Check key={i} state={ins.checks[i]} icon={ins.checks[i] === 'nt' ? (i === 2 ? 'vibrate' : 'clock') : undefined} title={t} sub={i === 2 && ins.phase !== 'locked' ? sub : null} />)}
      </div>
      {ins.phase === 'aim' && <Guide step="insert" />}
    </>
    footer = ins.phase === 'locked' ? <Btn icon="play" onClick={() => go('analyze')}>Begin analysis</Btn>
      : ins.phase === 'aim' ? <Btn icon="arrR" onClick={slide}>I slid it in</Btn> : <Btn disabled>Checking…</Btn>
  }
  if (step === 'analyze') {
    const lab = prog < 35 ? 'Reading your sample' : prog < 75 ? 'Counting molecules' : 'Saving securely'
    title = 'Your reader is reading your sample.'
    body = <>
      <div className="anim" style={{ height: 200, background: '#fff', borderColor: 'var(--ln)' }}><ReaderArt blink screen={`${prog}%`} /></div>
      <div className="card" style={{ padding: 18 }}>
        <div className="row2"><p className="ct1 sp">{lab}…</p><b style={{ fontSize: 20 }}>{prog}%</b></div>
        <div className="bar" style={{ marginTop: 12 }}><i style={{ width: `${prog}%` }} /></div>
      </div>
      <p className="bp">Leave the cartridge in the reader. About 1 minute.</p>
      <p className="cp">Demo: sped up from ~10 minutes.</p>
    </>
    footer = null
  }

  return <>
    <AppBar left={<BackBtn icon="x" label="Stop" onClick={() => setStopAsk(true)} />} right={<HelpBtn onClick={openAssist} />} />
    <div className="ct" style={{ gap: 14 }}>
      <Steps n={5} cur={idx} />
      <div className="row2" style={{ justifyContent: 'space-between' }}><p className="k" style={{ fontSize: 16 }}>Step {idx + 1} of 5</p>
        {s.test.assisted && <span className="pill ps s-in"><Icon n="users" s={14} />Sarah is following along</span>}</div>
      <h1 className="h2p" style={{ fontSize: 28 }}>{title}</h1>
      {body}
      {step !== 'analyze' && step !== 'prep' && <MediaToggles />}
      {step === 'prep' && <MediaToggles />}
    </div>
    {footer && <div className="ft" style={{ paddingTop: 10 }}>{footer}</div>}
    {stopAsk && <Sheet onClose={() => setStopAsk(false)}>
      <h2 className="h2p">Stop the test?</h2>
      <p className="bp">Your progress is saved. You can come back to this step.</p>
      <Btn onClick={() => setStopAsk(false)}>Keep going</Btn>
      <Btn kind="sec2" size="lg2" onClick={() => { up(d => { d.patient.screen = 'home' }); toast('Progress saved') }}>Stop for now</Btn>
    </Sheet>}
  </>
}

/* ---------- Ilytica Assist: camera-guided troubleshooting ---------- */
const ISSUES = {
  upside: { title: 'The cartridge is upside down.', fix: 'Turn it over', how: 'Blue label up, notch on the left.', seg: 'Turning the cartridge · 0:14–0:22', segStep: 'insert', from: 'insert', seen: 'Cartridge is upside down: label hidden, notch on the right.', say: '“Turn it over so you can see the blue label.”' },
  fill: { title: 'Not enough blood yet.', fix: 'Squeeze from the base', how: 'Gently squeeze from the bottom of your finger, then touch the drop to the tip.', seg: 'Getting a good drop · 0:31–0:40', segStep: 'fill', from: 'fill', seen: 'Blood stops below the fill line (about 60%).', say: '“Squeeze gently from the bottom of your finger.”' },
  finger: { title: 'Your finger is off the circle.', fix: 'Move it up and left', how: 'Put the pad of your finger right on the green circle.', seg: 'Placing your finger · 0:04–0:10', segStep: 'finger', from: 'finger', seen: 'Fingertip is below and right of the target.', say: '“Move your finger onto the green circle.”' },
}
export { ISSUES }

export function Assist() {
  const { s, up, toast } = useStore()
  const speak = useSpeak()
  const issue = ISSUES[s.test.issue] ? s.test.issue : 'upside'
  const I = ISSUES[issue]
  const [phase, setPhase] = useState('diagnose')
  const [play, setPlay] = useState(false)
  const [seg, setSeg] = useState(0)
  useEffect(() => { speak(I.title + ' ' + I.fix + '. ' + I.how) }, [issue])
  useEffect(() => {
    if (!play) return
    setSeg(0)
    const iv = setInterval(() => setSeg(v => { if (v >= 100) { clearInterval(iv); setPlay(false); return 100 } return v + 4 }), 120)
    return () => clearInterval(iv)
  }, [play])
  const check = () => {
    setPhase('checking')
    setTimeout(() => {
      up(d => {
        if (issue === 'upside') d.toggles.upsideDown = false
        if (issue === 'fill') d.toggles.lowBlood = false
        log(d, 'system', `Ilytica Assist: re-check passed (${issue === 'upside' ? 'orientation' : issue === 'fill' ? 'fill technique' : 'finger position'}).`)
      })
      setPhase('fixed'); buzz(80); speak('That looks right now.')
    }, 1600)
  }
  const back = () => up(d => { d.patient.screen = 'test'; d.test.step = I.from; d.test.issue = null })
  const ok = phase === 'fixed'
  return <>
    <AppBar left={<BackBtn onClick={back} />} right={<span className="pill pm s-in" style={{ fontSize: 15 }}><Icon n="spark" s={18} />Ilytica Assist</span>} />
    <div className="ct" style={{ gap: 12 }}>
      <h1 className="h2p" style={{ fontSize: 28 }}>{ok ? 'That looks right now.' : I.title}</h1>
      <Cam kind="assist" p={{ issue, ok }} height={206} liveLabel={phase === 'checking' ? 'Checking' : ok ? 'Checked' : 'Watching'} dotColor={ok ? '#4CC27F' : null} />
      {ok ? <div className="card" style={{ padding: '16px 18px', background: 'var(--ok50)', borderColor: 'var(--ok100)' }}>
        <Check state="ok" title={issue === 'upside' ? 'Blue label up, notch left' : issue === 'fill' ? 'Good drop technique' : 'Finger on the circle'} />
        <p className="cp" style={{ marginTop: 8 }}>Assist checks how things are set up. It never reads your result.</p>
      </div> : <>
        <div className="card" style={{ padding: '16px 18px', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
          <span className={`cb ${phase === 'checking' ? 'spin' : 'wa'}`} style={{ width: 44, height: 44 }}><Icon n={issue === 'upside' ? 'rotate' : issue === 'fill' ? 'drop' : 'hand'} s={26} /></span>
          <div><p className="ct1" style={{ fontSize: 21 }}>{I.fix}</p><p className="cp" style={{ marginTop: 2 }}>{I.how}</p></div>
        </div>
        <button className="card row2" style={{ padding: '12px 14px', gap: 12 }} onClick={() => setPlay(p => !p)}>
          <div style={{ width: 92, height: 60, borderRadius: 12, background: 'var(--b50)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--blue)', flex: 'none', overflow: 'hidden' }}>
            {play ? <HowTo step={I.segStep} /> : <Icon n="play" s={32} />}
          </div>
          <div className="sp"><p className="ct1" style={{ fontSize: 18 }}>{play ? 'Playing just this part' : 'Watch just this part'}</p><p className="cp" style={{ fontSize: 16 }}>{I.seg}</p>
            <div style={{ height: 6, borderRadius: 3, background: '#E4E9ED', marginTop: 8, position: 'relative' }}><i style={{ position: 'absolute', left: '30%', width: `${18 * (play || seg >= 100 ? seg / 100 : 1)}%`, top: 0, bottom: 0, background: 'var(--blue)', borderRadius: 3 }} /></div></div>
        </button>
      </>}
    </div>
    <div className="ft" style={{ paddingTop: 10, gap: 10 }}>
      {ok ? <Btn right="arrR" onClick={back}>Back to my test</Btn>
        : <Btn icon="check" disabled={phase === 'checking'} onClick={check}>{phase === 'checking' ? 'Checking…' : 'I fixed it · check again'}</Btn>}
      {!ok && <div style={{ display: 'flex', gap: 10 }}>
        <Btn kind="sec2" size="lg2" icon="phone" style={{ flex: 1, fontSize: 19 }} iconSize={24} onClick={() => { up(d => { d.test.helpRequested = true; notify(d, 'caretaker', 'Mom asked for help', `${I.title} Tap to coach her through it.`, { to: 'assist', urgent: true }); log(d, 'patient', 'Margaret asked Sarah for help from Assist.') }); toast('Calling Sarah… (simulated). Switch to Caretaker to see her side.') }}>Call Sarah</Btn>
        <Btn kind="sec2" size="lg2" icon="user" style={{ flex: 1, fontSize: 19 }} iconSize={24} onClick={() => up(d => { d.patient.screen = 'handoff' })}>A person</Btn>
      </div>}
    </div>
  </>
}

export function Handoff() {
  const { s, up, toast } = useStore()
  const [share, setShare] = useState(true)
  const I = ISSUES[s.test.issue] || ISSUES.upside
  return <>
    <AppBar left={<BackBtn onClick={() => up(d => { d.patient.screen = 'assist' })} />} right={<span className="pill pm s-in" style={{ fontSize: 15 }}><Icon n="spark" s={18} />Ilytica Assist</span>} />
    <div className="ct" style={{ gap: 14 }}>
      <h1 className="h1p" style={{ fontSize: 30 }}>Let's get you a person.</h1>
      <div className="card row2"><span className="av" style={{ width: 60, height: 60, fontSize: 20, background: '#5D7385' }}>JR</span><div><p className="ct1">Jordan · Ilytica support</p><p className="cp">Ready in about 2 minutes</p></div></div>
      <div className="card" style={{ padding: 18 }}>
        <p className="ct1">Jordan will already know:</p>
        <p className="cp" style={{ marginTop: 8 }}>You're on the {I.from === 'insert' ? 'cartridge' : I.from === 'fill' ? 'fill-line' : 'finger'} step. {I.seen} You've used Assist {Math.max(1, s.test.assistUses)} time{s.test.assistUses > 1 ? 's' : ''}.</p>
      </div>
      <div className="card row2" style={{ padding: '16px 18px' }}><Icon n="camera" s={32} style={{ color: 'var(--blue)' }} /><p className="ct1 sp" style={{ fontSize: 19 }}>Let Jordan see my camera</p><Switch on={share} onChange={setShare} label="Share camera" /></div>
      <p className="cp">You can turn this off at any time.</p>
    </div>
    <div className="ft">
      <Btn icon="video" onClick={() => { toast('Connecting to Jordan… (simulated)'); up(d => log(d, 'patient', `Margaret started a support video call${share ? ' with camera sharing' : ''}.`)) }}>Start video call</Btn>
      <Btn kind="sec2" size="lg2" icon="phone" onClick={() => toast('Calling Ilytica support… (simulated)')}>Phone call instead</Btn>
    </div>
  </>
}

export function ErrorScreen() {
  const { up } = useStore()
  return <>
    <AppBar left={<span className="wm">ilytica</span>} right={<HelpBtn onClick={() => up(d => { d.patient.screen = 'help' })} />} />
    <div className="ct">
      <span className="cb bd" style={{ width: 64, height: 64 }}><Icon n="drop" s={32} /></span>
      <h1 className="h1p">Not enough blood reached the reader.</h1>
      <p className="bp">This happens often. Nothing is broken.</p>
      <div className="card" style={{ padding: 18 }}>
        <p className="k" style={{ fontSize: 16 }}>What to do</p>
        <div className="chk" style={{ marginTop: 8 }}><span className="cb in" style={{ fontWeight: 700, fontSize: 18 }}>1</span><div className="ct1" style={{ fontSize: 19, fontWeight: 550 }}>Throw away this cartridge</div></div>
        <div className="chk"><span className="cb in" style={{ fontWeight: 700, fontSize: 18 }}>2</span><div className="ct1" style={{ fontSize: 19, fontWeight: 550 }}>Use a new one<div className="ct2">You have 3 left in your kit</div></div></div>
      </div>
      <p className="cp">Error code F-02 · fill volume 24 of 40 µL</p>
    </div>
    <div className="ft">
      <Btn icon="refresh" onClick={() => up(d => { d.toggles.lowBlood = false; d.test.attempts++; d.test.step = 'finger'; d.patient.screen = 'test'; log(d, 'patient', 'Margaret started again with a new cartridge.') })}>Start again</Btn>
      <Btn kind="sec2" size="lg2" icon="spark" onClick={() => up(d => { d.test.issue = 'fill'; d.test.assistUses++; d.patient.screen = 'assist' })}>Show me with Assist</Btn>
    </div>
  </>
}

export function After() {
  const { s, up } = useStore()
  const t = s.test
  const upState = t.upload === 'offline' ? 'wa' : t.upload === 'uploading' ? 'spin' : 'ok'
  const qcState = t.qc === 'checking' ? 'spin' : t.qc === 'pass' ? 'ok' : t.qc === 'fail' ? 'bd' : 'nt'
  const rv = s.result.status === 'released' ? 'ok' : t.qc === 'pass' ? 'spin' : 'nt'
  return <>
    <AppBar left={<span className="wm">ilytica</span>} right={<HelpBtn onClick={() => up(d => { d.patient.screen = 'help' })} />} />
    <div className="ct" style={{ gap: 14 }}>
      <h1 className="h1p">You're done. Your test is safe.</h1>
      {t.upload === 'offline' && <div className="card" style={{ background: '#F0F3F6', padding: '16px 18px' }}>
        <div className="row2"><Icon n="wifiOff" s={32} style={{ color: 'var(--ink2)' }} /><p className="bp" style={{ fontSize: 19 }}>No internet. We'll send it when you're online.</p></div>
        <Btn kind="sec2" size="md" icon="wifi" style={{ marginTop: 12 }} onClick={() => up(d => { d.toggles.offline = false; d.test.upload = 'uploading'; log(d, 'system', 'Reader back online. Uploading saved result.') })}>I'm back online (demo)</Btn>
      </div>}
      <div className="card" style={{ padding: 18 }}>
        <Check state="ok" title="Sample collected" />
        <Check state="ok" title="Reader finished" />
        <Check state="ok" icon="shield" title="Saved on your reader" sub="Kept safe for up to 7 days" />
        <Check state={upState} icon={upState === 'wa' ? 'upload' : undefined} title={t.upload === 'done' ? 'Sent to your doctor' : 'Sending to your doctor'} sub={t.upload === 'offline' ? 'Waiting for Wi-Fi' : t.upload === 'uploading' ? 'Uploading…' : null} />
        <Check state={qcState} icon={qcState === 'nt' ? 'shield' : undefined} title="Quality check" sub={t.qc === 'checking' ? 'Checking your sample…' : t.qc === 'pass' ? 'Your sample was good' : t.qc === 'fail' ? 'Needs a redo' : 'Next'} />
        <Check state={rv} icon={rv === 'nt' ? 'steth' : rv === 'spin' ? 'clock' : undefined} title="Dr. Chen reviews" sub={s.result.status === 'released' ? 'Your result is ready' : 'Usually 1–2 days'} />
      </div>
      <p className="cp">You can close the app. Nothing will be lost.</p>
    </div>
    <div className="ft">
      {s.result.status === 'released' ? <Btn icon="file" onClick={() => up(d => { d.patient.screen = 'result' })}>See my result</Btn>
        : t.qc === 'fail' ? <Btn icon="refresh" onClick={() => up(d => { d.patient.screen = 'qcfail' })}>What went wrong?</Btn>
          : <Btn icon="home" onClick={() => up(d => { d.patient.screen = 'home' })}>Back to home</Btn>}
    </div>
  </>
}

export function QcFail() {
  const { up } = useStore()
  return <>
    <AppBar left={<span className="wm">ilytica</span>} right={<HelpBtn onClick={() => up(d => { d.patient.screen = 'help' })} />} />
    <div className="ct">
      <span className="pill pl s-bd" style={{ alignSelf: 'flex-start' }}><Icon n="refresh" s={20} />Please redo your test</span>
      <h1 className="h1p">The lab couldn't read your sample clearly.</h1>
      <div className="card" style={{ padding: 18 }}><p className="k" style={{ fontSize: 16 }}>What happened</p><p className="bp" style={{ marginTop: 6, fontSize: 20 }}>There were small air bubbles in the sample. Your steps were fine.</p></div>
      <div className="card" style={{ padding: 18 }}><p className="k" style={{ fontSize: 16 }}>Next time</p><p className="bp" style={{ marginTop: 6, fontSize: 20 }}>Hold your finger still on the circle until the reader buzzes.</p></div>
      <p className="cp">Please redo by Friday, Dec 4.</p>
    </div>
    <div className="ft">
      <Btn icon="play" onClick={() => up(d => { d.toggles.qcFail = false; Object.assign(d.test, { status: 'active', step: 'prep', upload: 'none', qc: 'none' }); d.result.status = 'none'; d.patient.screen = 'test'; log(d, 'patient', 'Margaret started a redo with guidance.') })}>Redo with guidance</Btn>
      <Btn kind="sec2" size="lg2" onClick={() => up(d => { d.patient.screen = 'home' })}>Remind me later</Btn>
    </div>
  </>
}
