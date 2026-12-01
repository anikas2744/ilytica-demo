import React, { useEffect, useState } from 'react'
import { useStore, notify, log, stage, draft, fmtDate, shortDate, HISTORY, DEFAULT_DOCTOR } from '../store.jsx'
import { Icon, Btn, Seg, Switch, Stepper, DECISIONS } from '../components/ui.jsx'
import { LineChart } from '../components/art.jsx'
import { EvidencePop, Claim, CLAIMS } from './Evidence.jsx'

const go = (up, screen) => up(d => { d.doctor.screen = screen })
const OTHERS = [
  { n: 'Linda Okafor', id: 'IL-0311 · 69 F', c: 'Nov 30, 8:02', chg: ['wa', 'NfL +24.1%', 'Above RCV 21.8%'], q: ['ok', 'Passed'], note: 'Caretaker-assisted' },
  { n: 'Dolores Fuentes', id: 'IL-0207 · 77 F', c: 'Nov 30, 16:40', chg: null, q: ['bd', 'Low volume'], note: 'Redo sent automatically' },
  { n: 'Robert Kim', id: 'IL-0190 · 71 M', c: 'Dec 1, 7:48', chg: ['ok', 'Within RCV'], q: ['ok', 'Passed'], note: '—' },
  { n: 'Harold Brooks', id: 'IL-0352 · 80 M', c: 'Dec 1, 11:20', chg: ['ok', 'Within RCV'], q: ['ok', 'Passed'], note: 'Assist used once' },
  { n: 'Ana Petrov', id: 'IL-0415 · 68 F', c: 'Nov 29, 18:05', chg: ['ok', 'Within RCV'], q: ['ok', 'Passed'], note: 'Uploaded after 2 days offline' },
  { n: 'Walter Price', id: 'IL-0133 · 75 M', c: 'Nov 29, 9:31', chg: ['ok', 'Within RCV'], q: ['ok', 'Passed'], note: '—' },
]
const P = ({ t, icon, children }) => <span className={`pill ps s-${t}`}>{icon && <Icon n={icon} s={14} />}{children}</span>

function margaretRow(s) {
  const t = s.test, r = s.result
  if (r.status === 'released') return { chg: <><P t="in">Signed · {DECISIONS[r.decision].label}</P><div className="dsub" style={{ marginTop: 3 }}>Released {r.releasedAt}</div></>, q: <P t="ok" icon="check">Passed</P>, note: 'Released to patient' + (r.releaseCaretaker ? ' and caretaker' : ''), btn: 'Open', pri: false }
  if (r.status === 'awaiting') return { chg: <><P t="wa" icon="flag">p-tau217 +17.9%</P><div className="dsub" style={{ marginTop: 3 }}>Above RCV 14.3%</div></>, q: <P t="ok" icon="check">Passed</P>, note: 'Needs your review', btn: 'Review', pri: true }
  if (t.status === 'qc_failed') return { chg: <span className="dsub">Not calculated</span>, q: <P t="bd" icon="x">Air bubbles</P>, note: 'Redo sent automatically', btn: 'Open' }
  if (t.status === 'saved') return { chg: <span className="dsub">Pending</span>, q: t.upload === 'offline' ? <P t="nt" icon="wifiOff">Saved offline</P> : <P t="in" icon="upload">Checking</P>, note: t.upload === 'offline' ? 'On reader, waiting for Wi-Fi' : 'Uploading / quality check', btn: 'Open' }
  if (t.status === 'overdue') return { chg: <span className="dsub">Not collected</span>, q: <P t="bd" icon="alert">{t.overdueDays} d overdue</P>, note: 'Escalating', btn: 'Open' }
  if (t.status === 'active') return { chg: <span className="dsub">Collecting now</span>, q: <P t="in" icon="play">In progress</P>, note: t.assisted ? 'Caretaker-assisted' : 'Guided test', btn: 'Open' }
  return { chg: <span className="dsub">Due today</span>, q: <P t="nt">Not collected</P>, note: '—', btn: 'Open' }
}

function Nav({ cur }) {
  const { s, up } = useStore()
  const awaiting = 6 + (s.result.status === 'awaiting' ? 1 : 0)
  return <div className="nav"><div className="wm">ilytica</div><div className="org">Clinical · Site 04 (synthetic)</div>
    {[['dashboard', 'Dashboard', 'grid'], ['review', 'Margaret Ellis', 'user'], ['schedule', 'Schedules', 'cal'], ['reminders', 'Reminders', 'bell']].map(([k, l, i]) =>
      <button key={k} className={`nv ${cur === k ? 'on' : ''}`} onClick={() => go(up, k)}><Icon n={i} s={20} />{l}{k === 'dashboard' && <span className="ct3">{awaiting}</span>}</button>)}
    <div className="me"><span className="av">HC</span><div><div style={{ color: '#fff', fontWeight: 600, fontSize: 13 }}>Dr. Helen Chen</div><div style={{ fontSize: 12 }}>Neurology</div></div></div>
  </div>
}

function Inbox() {
  const { s, up } = useStore()
  const [open, setOpen] = useState(false)
  const items = s.inbox.doctor
  const unread = items.filter(x => !x.read).length
  return <div style={{ position: 'relative' }}>
    <button className="btn sm sec2" onClick={() => { setOpen(o => !o); up(d => d.inbox.doctor.forEach(x => { x.read = true })) }}><Icon n="bell" s={16} />Inbox{unread > 0 && <span className="badge">{unread}</span>}</button>
    {open && <div style={{ position: 'absolute', right: 0, top: 44, width: 380, background: '#fff', border: '1px solid var(--ln)', borderRadius: 14, boxShadow: '0 12px 32px rgba(16,32,46,.16)', zIndex: 20, padding: 8, maxHeight: 420, overflowY: 'auto' }}>
      {items.length === 0 && <p className="dsub" style={{ padding: 14 }}>Nothing yet.</p>}
      {items.map(n => <button key={n.id} style={{ display: 'block', width: '100%', padding: '10px 12px', borderRadius: 10 }} onClick={() => { setOpen(false); if (n.to) go(up, n.to) }}>
        <div className="row2" style={{ gap: 8 }}><b style={{ fontSize: 13.5 }} className="sp">{n.title}</b><span className="dsub">{n.t}</span></div><div className="dsub" style={{ marginTop: 2 }}>{n.body}</div></button>)}
    </div>}
  </div>
}

function Top({ children }) {
  return <div className="top">{children}<span className="sp" /><span className="iuo">Investigational use only · synthetic data</span><Inbox /></div>
}

function Dashboard() {
  const { s, up, toast } = useStore()
  const m = margaretRow(s)
  const st = stage(s)
  const awaiting = 6 + (s.result.status === 'awaiting' ? 1 : 0)
  const overdue = [
    s.test.status === 'overdue' && { n: 'Margaret Ellis', id: 'IL-0428', d: `${s.test.overdueDays} days · ${st === 'urgency' ? (s.test.callPending ? 'calling patient now' : 'patient call missed, caretaker called') : st === 'reason' ? (s.test.reason ? `reason: "${s.test.reason}"` : 'waiting for reason') : 'reminders sent'}`, p: st === 'urgency' || st === 'reason' ? ['bd', st === 'reason' ? 'Reason req.' : 'Urgency'] : ['wa', 'Text + light'], me: true },
    { n: 'James Whitfield', id: 'IL-0288', d: '5 days · caretaker reached 11:40', p: ['bd', 'Urgency'] },
    { n: 'Grace Lindqvist', id: 'IL-0376', d: '2 days · reason: "away from home"', p: ['wa', 'Text + light'] },
    { n: 'Thomas Reed', id: 'IL-0402', d: '1 day · push opened, snoozed', p: ['in', 'Push'] },
  ].filter(Boolean)
  const adh = [['Margaret Ellis', ['', '', '', '', '', 'l', '', s.test.status === 'overdue' ? 'm' : s.test.status === 'saved' ? '' : 'f'], s.test.status === 'overdue' ? '75%' : '88%'], ['Linda Okafor', Array(8).fill(''), '100%'], ['James Whitfield', ['', 'l', '', 'm', '', 'l', '', 'm'], '50%'], ['Robert Kim', Array(8).fill(''), '100%'], ['Grace Lindqvist', ['', '', 'l', '', '', '', '', 'l'], '75%'], ['Dolores Fuentes', ['', '', '', 'l', '', '', '', ''], '88%']]
  const other = () => toast('Synthetic demo: only Margaret Ellis is interactive.')
  return <>
    <Top><h3>Good morning, Dr. Chen</h3><span className="dsub">{s.clock.split('·')[0]}</span></Top>
    <div className="body">
      <div className="kpis">
        <div className="dc"><div className="kl">Active patients</div><div className="kv">48</div><div className="kd">Study NRV-204 · 2 sites</div></div>
        <div className="dc"><div className="kl">On-time adherence, 90 days</div><div className="kv">91%</div><div className="kd" style={{ color: 'var(--ok)' }}>▲ 3 pts vs prior 90 days</div></div>
        <div className="dc"><div className="kl">Awaiting your review</div><div className="kv">{awaiting}</div><div className="kd" style={{ color: 'var(--wa)' }}>{s.result.status === 'awaiting' ? 2 : 1} above personal range</div></div>
        <div className="dc"><div className="kl">Overdue tests</div><div className="kv">{overdue.length}</div><div className="kd" style={{ color: 'var(--bd)' }}>{overdue.filter(o => o.p[0] === 'bd').length} in urgency stage</div></div>
        <div className="dc"><div className="kl">QC failures, 30 days</div><div className="kv">{s.test.status === 'qc_failed' ? '6.1%' : '4.1%'}</div><div className="kd">{s.test.status === 'qc_failed' ? 3 : 2} of 49 samples</div></div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,2fr) minmax(0,1fr)', gap: 18, alignItems: 'start' }}>
        <div className="dc" style={{ padding: 0 }}>
          <div className="row2" style={{ padding: '16px 18px 10px' }}><h4 className="sp">Review queue</h4><span className="dsub">Click Margaret Ellis to open her review</span></div>
          <table><thead><tr><th>Patient</th><th>Collected</th><th>Change vs baseline</th><th>Sample quality</th><th>Notes</th><th></th></tr></thead>
            <tbody>
              <tr className={`click ${m.pri ? 'sel' : ''}`} onClick={() => go(up, 'review')}><td className="nw"><b>Margaret Ellis</b><div className="dsub">IL-0428 · 74 F</div></td><td className="nw">{s.test.status === 'saved' ? 'Dec 1' : '—'}</td><td>{m.chg}</td><td>{m.q}</td><td className="dsub">{m.note}</td><td><button className={`btn sm ${m.pri ? 'pri' : 'sec2'}`}>{m.btn}</button></td></tr>
              {OTHERS.map(o => <tr key={o.n} className="click" onClick={other}><td className="nw"><b>{o.n}</b><div className="dsub">{o.id}</div></td><td className="nw">{o.c}</td><td>{o.chg ? <><P t={o.chg[0]} icon={o.chg[0] === 'wa' ? 'flag' : null}>{o.chg[1]}</P>{o.chg[2] && <div className="dsub" style={{ marginTop: 3 }}>{o.chg[2]}</div>}</> : <span className="dsub">Not calculated</span>}</td><td><P t={o.q[0]} icon={o.q[0] === 'ok' ? 'check' : 'x'}>{o.q[1]}</P></td><td className="dsub">{o.note}</td><td><button className="btn sm sec2">Review</button></td></tr>)}
            </tbody></table>
          <div className="dsub" style={{ padding: '12px 18px' }}>RCV = reference change value: the smallest change unlikely to be explained by assay and within-person variation (95% two-sided).</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="dc">
            <div className="row2" style={{ marginBottom: 6 }}><h4 className="sp">Overdue and escalating</h4><button className="btn sm sec2" onClick={() => go(up, 'schedule')}>Thresholds</button></div>
            {overdue.map(o => <div key={o.n} className="li" style={o.me ? { cursor: 'pointer' } : null} onClick={o.me ? () => go(up, 'review') : other}><div className="sp"><div className="t1" style={{ fontSize: 14 }}>{o.n} <span className="dsub">{o.id}</span></div><div className="t2" style={{ fontSize: 12.5 }}>{o.d}</div></div><P t={o.p[0]}>{o.p[1]}</P></div>)}
            <button className="btn sm pri" style={{ marginTop: 12, width: '100%' }} onClick={() => go(up, 'reminders')}><Icon n="send" s={16} />Send manual reminder</button>
          </div>
          <div className="dc">
            <h4>Adherence by patient · last 8 tests</h4>
            <div className="dsub" style={{ margin: '4px 0 10px' }}>Green on time · amber late · red missed · grey upcoming</div>
            {adh.map(([n, c, p]) => <div key={n} className="li"><span className="sp" style={{ fontSize: 13.5, fontWeight: 600 }}>{n}</span><span className="cells">{c.map((x, i) => <i key={i} className={x} />)}</span><span className="num" style={{ width: 40 }}>{p}</span></div>)}
          </div>
        </div>
      </div>
    </div>
  </>
}

function Review() {
  const { s, up, toast } = useStore()
  const r = s.result, t = s.test
  const has = r.status !== 'none'
  const n = has ? 9 : 8
  const [confirm, setConfirm] = useState(false)
  const [pop, setPop] = useState(null)
  const ver = r.verified || {}
  const nVer = Object.keys(CLAIMS).filter(k => ver[k]).length
  const open = (id, anchor, draw) => setPop(p => p && p.id === id && p.draw === draw ? null : { id, anchor, draw })
  const toggleVer = id => up(d => { d.result.verified = { ...(d.result.verified || {}), [id]: !(d.result.verified || {})[id] } })
  const mk = arr => arr.slice(0, n).map((v, i) => ({ d: HISTORY.dates[i], v, late: i === 6 }))
  const signed = r.status === 'released'
  const setDec = k => up(d => { d.result.decision = k; if (!d.result.edited) d.result.message = draft(k, d.result.repeatDays) })
  const release = () => up(d => {
    d.result.status = 'released'; d.result.releasedAt = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    d.result.seenPatient = false; d.result.seenCaretaker = false
    const nv = Object.values(d.result.verified || {}).filter(Boolean).length
    const D = DECISIONS[d.result.decision]
    log(d, 'doctor', `Dr. Chen signed and released the result: ${D.label.toLowerCase()} (${nv} of 7 AI statements verified).`)
    if (d.result.releasePatient) notify(d, 'patient', 'Your result is ready', 'Dr. Chen reviewed your December 1 test.', { to: 'result' })
    if (d.result.releaseCaretaker && d.patient.caretakerLinked && d.caretaker.prefs.result.push) notify(d, 'caretaker', "Mom's result is ready", D.label + ' · from Dr. Chen', { to: 'result' })
    if (d.result.decision === 'repeat') { const dt = new Date(2026, 11, 1 + d.result.repeatDays); d.caretaker.appts = d.caretaker.appts.filter(a => a.id !== 'rep'); d.caretaker.appts.splice(1, 0, { id: 'rep', day: dt.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(), date: dt.getDate(), mon: 'Dec', title: 'Repeat blood test', sub: 'Requested by Dr. Chen', kind: 'test', isNew: true }) }
  })
  let banner = null
  if (!has) banner = t.status === 'qc_failed' ? ['bd', "Today's sample failed the quality check (air bubbles in image fields 12–19). A guided redo was sent to the patient automatically; nothing to review."]
    : t.status === 'saved' ? ['in', t.upload === 'offline' ? "Today's test is saved on the patient's reader and will upload when it's back online." : "Today's test is uploading and going through the quality check."]
      : t.status === 'overdue' ? ['wa', `Today's test is ${t.overdueDays} days overdue. Escalation is running; see Schedules for thresholds.`]
        : t.status === 'active' ? ['in', 'Margaret is doing her guided test right now.'] : ['nt', "Today's test hasn't been collected yet. Showing history through Nov 17."]
  return <>
    <Top><button className="dsub row2" style={{ gap: 4 }} onClick={() => go(up, 'dashboard')}><Icon n="chevL" s={18} />Dashboard</button><span style={{ color: '#B6C2CC' }}>/</span><h3>Margaret Ellis</h3><span className="dsub">IL-0428 · 74 F · reader 0428 · caretaker Sarah Ellis</span></Top>
    <div className="body" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 440px', gap: 18, alignItems: 'start' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {banner && <div className="dc row2" style={{ background: `var(--${banner[0] === 'nt' ? 'b50' : banner[0] + '50'})`, borderColor: 'transparent' }}><Icon n="info" s={20} /><span style={{ fontSize: 13.5 }}>{banner[1]}</span></div>}
        <div className="dc">
          <div className="row2"><div className="sp"><h4>p-tau217 · individual baseline comparison</h4><div className="dsub">Plasma, fingerstick · pg/mL · {n} draws since Jun 2</div></div>
            <div style={{ textAlign: 'right' }}><div style={{ fontSize: 24, fontWeight: 750 }}>{HISTORY.ptau[n - 1].toFixed(2)} <span style={{ fontSize: 13, color: 'var(--ink3)', fontWeight: 550 }}>pg/mL</span></div>{has ? <P t="wa" icon="flag">+17.9% · above RCV</P> : <P t="ok">+8.0% · within RCV</P>}</div></div>
          <div style={{ marginTop: 8 }}><LineChart large flag={has} height={270} sel={pop && pop.id === 'draw' ? pop.draw : null} onPoint={(i, el) => open('draw', el, i)} data={mk(HISTORY.ptau)} base={[2.58, 2.66, 2.62]} rcv={2.995} lo={2.4} hi={3.2} ticks={[2.4, 2.6, 2.8, 3.0, 3.2]} dec={1} /></div>
          <div className="row2 dsub" style={{ gap: 18, marginTop: 4, flexWrap: 'wrap' }}><span className="row2" style={{ gap: 6 }}><i style={{ width: 14, height: 10, background: '#DCEAF5', borderRadius: 2 }} />Personal baseline (3 draws)</span><span className="row2" style={{ gap: 6 }}><i style={{ width: 16, borderTop: '2px dashed #C58A1E' }} />RCV threshold +14.3%</span><span className="row2" style={{ gap: 6 }}><i style={{ width: 10, height: 10, borderRadius: '50%', background: '#fff', border: '2px solid #C58A1E' }} />Late draw (Nov 7)</span></div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 14 }}>
          {[['NfL', HISTORY.nfl, '+3.8%', '19.1 pg/mL · RCV 21.8%', [18.1, 18.6, 18.4], 22.4, 16, 23, [16, 20], 0], ['GFAP', HISTORY.gfap, '+3.5%', '147 pg/mL · RCV 18.6%', [140, 145, 142], 168.4, 120, 175, [120, 150], 0], ['Aβ42/40', HISTORY.ab, '−2.2%', '0.089 ratio · RCV 9.5%', [.090, .092, .091], .0824, .078, .096, [.08, .09], 2]].map(([l, arr, ch, sub, b, rcv, lo, hi, ticks, dec]) =>
            <div key={l} className="dc" style={{ padding: '14px 16px' }}><div className="row2"><b className="sp" style={{ fontSize: 14 }}>{l}</b>{has && <P t="ok">{ch}</P>}</div><div className="dsub">{has ? sub : 'History through Nov 17'}</div><div style={{ marginTop: 6 }}><LineChart onPoint={has ? (i, el) => open('others', el) : null} data={mk(arr)} base={b} rcv={rcv} lo={lo} hi={hi} ticks={ticks} dec={dec} /></div></div>)}
        </div>
        {has && <div className="dc">
          <div className="row2" style={{ marginBottom: 6 }}><h4 className="sp">Sample quality and assay · Dec 1 draw</h4><P t="ok" icon="check">All 10 checks passed</P></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 28px' }}>
            {[[['Sample volume', '52 µL (≥ 40)'], ['Hemolysis index', 'Low (0.4)'], ['Image focus', '0.97 (≥ 0.90)'], ['Fields imaged', '48 of 48'], ['Count CV', '3.8% (≤ 8%)']], [['Calibrators', '2 of 2 in ±5%'], ['Cartridge lot', 'L24-1187'], ['Reader', '0428 · fw 2.3.1'], ['Offline storage', t.wasOffline ? 'Yes · checksum OK' : 'Not needed'], ['Temperature', '22.4 °C']]].map((col, i) =>
              <div key={i}>{col.map(([a, b]) => <div key={a} className="qrow"><span>{a}</span><span>{b}</span><P t="ok">Pass</P></div>)}</div>)}
          </div>
          <div className="dsub" style={{ marginTop: 8 }}>Digital single-molecule immunoassay, image-based counting · CVa 4.2% · lot exp Mar 2027 · Assist used {t.assistUses} time{t.assistUses === 1 ? '' : 's'} during collection{t.assisted ? ' · caretaker-assisted' : ''}</div>
        </div>}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="ai">
          <div className="row2" style={{ gap: 8 }}><Icon n="spark" s={20} style={{ color: 'var(--blue)' }} /><b className="sp" style={{ fontSize: 15 }}>AI review summary</b><span className="sim" style={{ background: '#fff' }}>Simulated</span></div>
          {has ? <>
            <div className="row2" style={{ gap: 10, marginTop: 10 }}><span className="dsub" style={{ fontSize: 12, fontWeight: 650, whiteSpace: 'nowrap' }}>{nVer} of 7 statements verified</span><span className="vbar"><i style={{ width: `${nVer / 7 * 100}%` }} /></span></div>
            <p style={{ fontSize: 13.5, lineHeight: 1.7, marginTop: 8 }}>
              <Claim id="value" verified={ver.value} active={pop && pop.id === 'value'} onOpen={open}>p-tau217 is <b>3.09 pg/mL</b></Claim>,{' '}
              <Claim id="baseline" verified={ver.baseline} active={pop && pop.id === 'baseline'} onOpen={open}><b>+17.9%</b> from her personal baseline of 2.62 pg/mL</Claim>.{' '}
              <Claim id="rcv" verified={ver.rcv} active={pop && pop.id === 'rcv'} onOpen={open}>This exceeds her reference change value of 14.3%</Claim>.{' '}
              <Claim id="others" verified={ver.others} active={pop && pop.id === 'others'} onOpen={open}>NfL, GFAP and Aβ42/40 are within their RCVs</Claim>.{' '}
              <Claim id="history" verified={ver.history} active={pop && pop.id === 'history'} onOpen={open}>The prior 8 results were all within RCV</Claim>.{' '}
              <Claim id="qc" verified={ver.qc} active={pop && pop.id === 'qc'} onOpen={open}>The sample passed all quality checks</Claim>.
            </p>
            <div style={{ marginTop: 12, padding: 12, borderRadius: 10, background: '#fff', border: '1px solid var(--b100)' }}>
              <div className="row2" style={{ gap: 6 }}><Icon n="book" s={16} style={{ color: 'var(--blue)' }} /><b style={{ fontSize: 13 }} className="sp">Protocol guidance</b><span className="dsub" style={{ fontSize: 11.5 }}>Not a clinical recommendation</span></div>
              <p style={{ fontSize: 13.5, lineHeight: 1.7, marginTop: 6 }}><Claim id="protocol" verified={ver.protocol} active={pop && pop.id === 'protocol'} onOpen={open}>Study protocol §6.2 says to consider a confirmatory repeat draw within 7–14 days</Claim> when a single value exceeds RCV and quality control passed.</p>
              {!signed && <div className="row2" style={{ gap: 8, marginTop: 8 }}><button className="btn sm sec2" onClick={() => setDec('repeat')}><Icon n="info" s={14} />Start from "Repeat test"</button><span className="dsub" style={{ fontSize: 12 }}>You can choose any decision.</span></div>}
            </div>
            <p className="dsub" style={{ marginTop: 10, fontSize: 12 }}>Click any underlined statement, source or chart point to see the data behind it.</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>{Object.entries(CLAIMS).map(([k, c]) => <button key={k} className={`src ${ver[k] ? 'ok' : ''}`} onClick={e => open(k, e.currentTarget)}><span className="evn" style={{ verticalAlign: 'baseline', background: ver[k] ? 'var(--ok)' : undefined }}>{ver[k] ? '✓' : c.n}</span>{c.src.split(' · ')[0]}</button>)}</div>
          </> : <p className="dsub" style={{ marginTop: 10 }}>A summary appears once a new result passes the quality check. You can still click any chart point to see that draw's source data.</p>}
          <div className="row2" style={{ gap: 8, marginTop: 12, padding: '8px 10px', borderRadius: 8, background: '#F4F6F8', fontSize: 12.5, color: 'var(--ink2)', alignItems: 'flex-start' }}><Icon n="shield" s={16} style={{ marginTop: 2 }} /><span>Limits: a single result above RCV can reflect analytical or biological variation. This summary is not a diagnosis and gives no treatment or medication advice.</span></div>
        </div>
        <div className="dc" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="row2"><h4 className="sp">Your decision</h4><span className="dsub">{signed ? `Signed ${r.releasedAt}` : 'Required before release'}</span></div>
          <div className="dec">{Object.entries(DECISIONS).map(([k, D]) => <button key={k} disabled={!has || signed} className={`de ${r.decision === k ? 'on' : ''}`} onClick={() => setDec(k)}><span className={`ri ${D.cls}`}><Icon n={D.icon} s={16} /></span>{D.short}</button>)}</div>
          {r.decision === 'repeat' && <div className="row2" style={{ gap: 10 }}><span style={{ fontSize: 13, fontWeight: 650, color: 'var(--ink2)' }} className="sp">Repeat in</span>
            <Stepper value={r.repeatDays} min={3} max={21} fmt={v => `${v} days`} onChange={v => up(d => { d.result.repeatDays = v; if (!d.result.edited) d.result.message = draft('repeat', v) })} /><span className="dsub">→ {shortDate(r.repeatDays)}</span></div>}
          <div className="fld"><label className="row2" style={{ gap: 6 }}>Patient message {r.decision && <span className="pill ps s-in" style={{ fontWeight: 600 }}>{r.edited ? 'Edited by you' : 'AI draft from your decision · editable'}</span>}</label>
            <textarea className="ta" disabled={!r.decision || signed} placeholder={has ? 'Choose a decision first. The AI drafts a plain-language message from it.' : 'Waiting for a result.'} value={r.message} onChange={e => up(d => { d.result.message = e.target.value; d.result.edited = true })} />
            {r.edited && !signed && <button className="dsub" style={{ color: 'var(--blue)', fontWeight: 600, alignSelf: 'flex-start' }} onClick={() => up(d => { d.result.edited = false; d.result.message = draft(d.result.decision, d.result.repeatDays) })}>Regenerate draft</button>}</div>
          <div className="row2" style={{ gap: 14, fontSize: 13 }}>
            <span className="row2" style={{ gap: 8 }}><Switch small on={r.releasePatient} onChange={v => up(d => { d.result.releasePatient = v })} label="Release to patient" />Release to patient</span>
            <span className="row2" style={{ gap: 8 }}><Switch small on={r.releaseCaretaker} onChange={v => up(d => { d.result.releaseCaretaker = v })} label="Release to caretaker" />Release to caretaker</span>
          </div>
          {signed ? <div className="row2" style={{ gap: 10 }}><P t="ok" icon="check">Released</P><span className="sp dsub">Margaret {r.seenPatient ? 'has opened it' : "hasn't opened it yet"} · Sarah {r.seenCaretaker ? 'has opened it' : "hasn't yet"}</span><button className="btn sm sec2" onClick={() => up(d => { d.result.status = 'awaiting'; log(d, 'doctor', 'Dr. Chen reopened the result to amend it (demo).') })}>Amend</button></div>
            : <div className="row2" style={{ gap: 10 }}><button className="btn sm sec2" disabled={!r.decision} onClick={() => toast('Draft saved')}>Save draft</button><span className="sp dsub" style={{ fontSize: 12 }}>Nothing is sent until you sign.</span><button className="btn sm pri" style={{ height: 40, padding: '0 18px' }} disabled={!r.decision || !r.message.trim()} onClick={() => setConfirm(true)}><Icon n="edit" s={16} />Sign and release</button></div>}
        </div>
      </div>
    </div>
    {pop && <EvidencePop id={pop.id} draw={pop.draw} anchor={pop.anchor} verified={ver[pop.id]} onVerify={() => toggleVer(pop.id)} onClose={() => setPop(null)} onOpen={() => toast('Full EHR record view is out of scope for this demo')} />}
    {confirm && <div className="modal-bg" onClick={() => setConfirm(false)}><div className="modal" onClick={e => e.stopPropagation()} style={{ width: 480 }}>
      <h3>Sign and release this result?</h3>
      <p style={{ marginTop: 10, fontSize: 14, color: 'var(--ink2)' }}>Decision: <b>{DECISIONS[r.decision].label}</b>{r.decision === 'repeat' ? ` (${shortDate(r.repeatDays)})` : ''}. It will go to {[r.releasePatient && 'Margaret', r.releaseCaretaker && s.patient.caretakerLinked && 'Sarah'].filter(Boolean).join(' and ') || 'the chart only'}.</p>
      <div className="ta" style={{ marginTop: 12, minHeight: 0 }}>{r.message}</div>
      <div className="row2" style={{ gap: 8, marginTop: 12, fontSize: 13, color: nVer === 7 ? 'var(--ok)' : 'var(--wa)' }}><Icon n={nVer === 7 ? 'check' : 'alert'} s={16} />{nVer === 7 ? 'You verified all 7 AI statements against source data.' : `${nVer} of 7 AI statements verified. You can still sign; unverified ones are noted in the audit log.`}</div>
      <div className="row2" style={{ marginTop: 16, justifyContent: 'flex-end', gap: 10 }}><button className="btn sm sec2" onClick={() => setConfirm(false)}>Cancel</button><button className="btn sm pri" style={{ height: 40 }} onClick={() => { release(); setConfirm(false); toast('Signed and released. Switch to Patient or Caretaker to see it.') }}><Icon n="edit" s={16} />Sign as Dr. Helen Chen</button></div>
    </div></div>}
  </>
}

function Schedule() {
  const { s, up, toast } = useStore()
  const D = s.doctor
  const set = (k, v) => up(d => { d.doctor[k] = v })
  const Ch = ({ row }) => <span className="row2" style={{ gap: 6 }}>{[['push', 'Push', 'bell'], ['text', 'Text', 'msg'], ['call', 'Call', 'phone']].map(([c, l, i]) =>
    <button key={c} className={`chip ${D.channels[row][c] ? 'on' : ''}`} onClick={() => up(d => { d.doctor.channels[row][c] = !d.doctor.channels[row][c] })}><Icon n={i} s={14} />{l}</button>)}</span>
  const st = stage(s)
  return <>
    <Top><h3>Testing schedule · Margaret Ellis</h3><span className="dsub">IL-0428 · overrides the study default for this patient only</span></Top>
    <div className="body">
      <div className="dc">
        <h4>Schedule</h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 14, marginTop: 14 }}>
          <div className="fld"><label>Frequency</label><select className="dinp" value={D.freq} onChange={e => set('freq', +e.target.value)}><option value={7}>Every 7 days</option><option value={14}>Every 14 days</option><option value={28}>Every 28 days</option></select></div>
          <div className="fld"><label>Next due</label><div className="dinp"><Icon n="cal" s={16} style={{ color: 'var(--ink3)' }} />{shortDate(D.freq)}</div></div>
          <div className="fld"><label>Test window</label><div className="dinp">8 AM – 6 PM</div></div>
          <div className="fld"><label>Guided walkthrough</label><select className="dinp" defaultValue="5"><option value="5">First 5 tests</option><option value="all">Always</option><option value="0">Off</option></select></div>
        </div>
        {s.result.decision === 'repeat' && s.result.status === 'released' && <div className="row2" style={{ gap: 10, marginTop: 14 }}><P t="in">Added</P><span style={{ fontSize: 13.5 }}>One-off repeat test on <b>{shortDate(s.result.repeatDays)}</b> from your Dec 1 review</span></div>}
      </div>
      <div className="dc">
        <div className="row2"><div className="sp"><h4>Escalation thresholds</h4><div className="dsub">Days after a missed due date. Changes apply immediately to the patient and caretaker apps.</div></div><button className="btn sm sec2" onClick={() => { up(d => { Object.assign(d.doctor, structuredClone(DEFAULT_DOCTOR)) }); toast('Reset to study default') }}>Reset to study default</button></div>
        <div className="esc" style={{ marginTop: 10, borderTop: 0, fontSize: 12, fontWeight: 650, color: 'var(--ink3)', padding: '6px 0 0' }}><span>Trigger</span><span>What happens</span><span>Channels</span></div>
        <div className="esc"><span className="row2" style={{ gap: 8 }}><P t="in">Due</P><b>Day 0</b></span><span>Reminder at 9:00 AM; reader light on</span><Ch row="d0" /></div>
        <div className="esc"><Stepper value={D.d1} min={1} max={D.d3 - 1} fmt={v => `${v} d`} onChange={v => set('d1', v)} /><span>Second reminder; caretaker notified per their quiz</span><Ch row="d1" /></div>
        <div className="esc"><Stepper value={D.d3} min={D.d1 + 1} max={D.urgency - 1} fmt={v => `${v} d`} onChange={v => set('d3', v)} /><span>Daily text; reader light blinks</span><Ch row="d3" /></div>
        <div className="esc" style={{ background: 'var(--bd50)', margin: '0 -18px', padding: '14px 18px', borderTop: '1px solid var(--bd100)' }}><Stepper value={D.urgency} min={D.d3 + 1} max={D.reasonDays - 1} fmt={v => `${v} d`} onChange={v => set('urgency', v)} />
          <span><b>Urgency stage.</b> Live instruction mode on open; phone calls at 10 AM and 4 PM. Caretaker called if no answer within <Stepper value={D.careHours} min={1} max={12} fmt={v => `${v} h`} onChange={v => set('careHours', v)} /></span><Ch row="urg" /></div>
        <div className="esc"><Stepper value={D.reasonDays} min={D.urgency + 1} max={21} fmt={v => `${v} d`} onChange={v => set('reasonDays', v)} /><span>Patient must give a reason to snooze; study coordinator alerted</span><Ch row="reason" /></div>
        <div className="row2" style={{ gap: 24, marginTop: 14, fontSize: 13.5 }}>
          <span className="row2" style={{ gap: 8 }}><Switch small on={D.quietRespect} onChange={v => set('quietRespect', v)} label="Respect quiet hours" />Respect patient quiet hours before urgency stage</span>
          <span className="row2" style={{ gap: 8 }}><Switch small on={D.notifyUrgency} onChange={v => set('notifyUrgency', v)} label="Notify me" />Notify me when urgency stage starts</span>
        </div>
        {s.test.status === 'overdue' && <div className="row2" style={{ marginTop: 14, gap: 10, padding: '10px 12px', background: 'var(--b50)', borderRadius: 10 }}><Icon n="info" s={18} style={{ color: 'var(--blue)' }} /><span style={{ fontSize: 13.5 }}>Margaret is {s.test.overdueDays} days overdue, so with these settings she is in the <b>{{ d0: 'due', d1: 'second reminder', d3: 'daily text', urgency: 'urgency', reason: 'reason required' }[st]}</b> stage. Switch to Patient to see the effect.</span></div>}
      </div>
    </div>
  </>
}

function Reminders() {
  const { s, up, toast } = useStore()
  const [to, setTo] = useState('patient')
  const [urg, setUrg] = useState('elevated')
  const [ch, setCh] = useState('text')
  const [msg, setMsg] = useState("Hi Margaret, this is Dr. Chen's office. Please do your blood test today. Sarah can help if you'd like.")
  const send = () => {
    up(d => {
      const targets = to === 'both' ? ['patient', 'caretaker'] : [to]
      targets.forEach(r => {
        if (ch === 'call' && r === 'patient' && d.patient.onboarded) d.test.callPending = true
        else notify(d, r, ch === 'text' ? "Text from Dr. Chen's office" : "Reminder from Dr. Chen's office", msg, { to: 'home', urgent: urg === 'urgent' })
      })
      d.doctor.reminders.unshift({ id: Date.now(), to, urg, ch, msg, t: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) })
      log(d, 'doctor', `Dr. Chen's office sent a ${urg} ${ch} reminder to ${to === 'both' ? 'Margaret and Sarah' : to === 'patient' ? 'Margaret' : 'Sarah'}.`)
    })
    toast(ch === 'call' ? 'Calling… switch to Patient to answer.' : 'Sent. Switch roles to see it arrive.')
  }
  return <>
    <Top><h3>Manual reminder · Margaret Ellis</h3></Top>
    <div className="body" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 420px', gap: 18, alignItems: 'start' }}>
      <div className="dc" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="fld"><label>Send to</label><Seg className="dseg" options={[['patient', 'Patient', 'user'], ['caretaker', 'Caretaker', 'users'], ['both', 'Both']]} value={to} onChange={setTo} /></div>
        <div className="fld"><label>Urgency</label><Seg className="dseg" options={[['routine', 'Routine', null, 'r'], ['elevated', 'Elevated', null, 'e'], ['urgent', 'Urgent', null, 'x']]} value={urg} onChange={setUrg} /></div>
        <div className="fld"><label>Channel</label><Seg className="dseg" options={[['push', 'Push', 'bell'], ['text', 'Text', 'msg'], ['call', 'Phone call', 'phone']]} value={ch} onChange={setCh} /></div>
        {ch !== 'call' ? <div className="fld"><label>Message</label><textarea className="ta" maxLength={160} value={msg} onChange={e => setMsg(e.target.value)} /><span className="dsub">{msg.length} of 160 characters</span></div>
          : <div className="dsub" style={{ padding: '10px 12px', background: '#F4F6F8', borderRadius: 10 }}>An automated care-line call rings the patient's phone and offers guided testing or a call to her caretaker.</div>}
        <div className="row2" style={{ gap: 10 }}><button className="btn sm sec2" onClick={() => toast('Scheduling is out of scope for this demo')}>Schedule for later</button><span className="sp" /><button className="btn sm pri" style={{ height: 40, padding: '0 18px' }} onClick={send}><Icon n="send" s={16} />{ch === 'call' ? 'Place call now' : ch === 'text' ? 'Send text now' : 'Send push now'}</button></div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {ch !== 'call' && <div className="dc" style={{ background: '#F1F4F7', display: 'flex', justifyContent: 'center' }}>
          <div style={{ width: 300, background: '#fff', border: '1px solid var(--ln)', borderRadius: 20, padding: 14 }}>
            <div className="dsub" style={{ textAlign: 'center', fontSize: 12 }}>Preview · {to === 'caretaker' ? 'caretaker' : 'patient'} phone</div>
            <div style={{ background: '#F6F7F5', borderRadius: 14, padding: 12, marginTop: 10 }}><div className="row2" style={{ gap: 8 }}><span style={{ width: 24, height: 24, borderRadius: 6, background: urg === 'urgent' ? 'var(--bd)' : 'var(--blue)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 13 }}>i</span><span style={{ fontSize: 12, fontWeight: 650, color: 'var(--ink3)' }}>{ch === 'text' ? 'Messages' : 'ilytica'}</span></div><p style={{ fontSize: to === 'caretaker' ? 15 : 17, lineHeight: 1.4, marginTop: 8 }}>{msg}</p></div>
          </div>
        </div>}
        <div className="dc"><h4>Sent</h4>
          {s.doctor.reminders.length === 0 ? <p className="dsub" style={{ marginTop: 8 }}>No manual reminders yet.</p> : s.doctor.reminders.map(r => <div key={r.id} className="li"><div className="sp"><div className="t1" style={{ fontSize: 13.5 }}>{r.ch} to {r.to} · {r.urg}</div><div className="t2" style={{ fontSize: 12.5 }}>{r.ch === 'call' ? 'Care-line call' : r.msg}</div></div><span className="dsub">{r.t}</span></div>)}
        </div>
      </div>
    </div>
  </>
}

export default function DoctorApp() {
  const { s } = useStore()
  const sc = s.doctor.screen
  return <div className="dt">
    <Nav cur={sc} />
    <div className="main">{{ dashboard: <Dashboard />, review: <Review />, schedule: <Schedule />, reminders: <Reminders /> }[sc] || <Dashboard />}</div>
  </div>
}
