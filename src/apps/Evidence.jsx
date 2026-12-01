import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Icon } from '../components/ui.jsx'
import { HISTORY } from '../store.jsx'

/* ---------- synthetic source data behind each AI claim ---------- */
const mean = a => a.reduce((x, y) => x + y, 0) / a.length
const sd = a => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)) }
/* rescale a noise pattern to an exact mean and CV so popup numbers match the rest of the app */
const norm = (a, m, cv, dp) => { const mu = mean(a), s = sd(a); return a.map(v => +(m + (v - mu) / s * m * cv / 100).toFixed(dp)) }
const FIELDS = norm(Array.from({ length: 48 }, (_, i) => Math.sin(i * 1.7) + .45 * Math.cos(i * .9)), 212, 3.8, 1)
const F_MEAN = mean(FIELDS), F_CV = sd(FIELDS) / F_MEAN * 100
const CAL = [[0, 4], [0.5, 38], [1, 71], [2, 139], [4, 276], [8, 548]]
const CTRL = norm(Array.from({ length: 20 }, (_, i) => Math.sin(i * 2.3) + .5 * Math.cos(i * 1.1)), 2.5, 4.2, 3)
const CTRL_CV = sd(CTRL) / mean(CTRL) * 100
const BASE = 2.62
const DELTAS = HISTORY.ptau.map(v => (v - BASE) / BASE * 100)

export const CLAIMS = {
  value: { n: 1, title: 'p-tau217 = 3.09 pg/mL', src: 'Reader 0428 · Dec 1, 9:26 AM · image set, 48 fields' },
  baseline: { n: 2, title: '+17.9% vs personal baseline 2.62 pg/mL', src: 'Baseline draws Jun 2, Jun 16, Jun 30 · same assay' },
  rcv: { n: 3, title: 'Exceeds reference change value (14.3%)', src: 'Lot L24-1187 QC · within-person variation reference' },
  others: { n: 4, title: 'NfL, GFAP and Aβ42/40 within RCV', src: 'Dec 1 draw · same cartridge, 4-plex' },
  history: { n: 5, title: 'Prior 8 results within RCV', src: '9 draws since Jun 2 · patient record IL-0428' },
  qc: { n: 6, title: 'Sample passed all quality checks', src: 'Reader self-check + cloud QC · Dec 1' },
  protocol: { n: 7, title: 'Protocol: confirmatory repeat draw', src: 'Study NRV-204 protocol v3.1 §6.2 (synthetic)' },
}

/* ---------- tiny charts (fixed width inside the popup) ---------- */
const W = 404
function Bars({ vals, h = 70, line, color = '#3678AD', hi = [], lab }) {
  const mx = Math.max(...vals) * 1.05, mn = Math.min(0, ...vals), bw = W / vals.length
  const Y = v => h - 14 - (v - mn) / (mx - mn) * (h - 22)
  return <svg width={W} height={h} style={{ display: 'block' }}>
    {mn < 0 && <line x1="0" x2={W} y1={Y(0)} y2={Y(0)} stroke="#C3CED8" />}
    {vals.map((v, i) => <rect key={i} x={i * bw + bw * .15} y={Math.min(Y(v), Y(0))} width={bw * .7} height={Math.abs(Y(0) - Y(v))} rx="1.5" fill={hi.includes(i) ? '#C58A1E' : color} opacity={hi.length && !hi.includes(i) ? .55 : 1} />)}
    {line != null && <><line x1="0" x2={W} y1={Y(line)} y2={Y(line)} stroke="#C58A1E" strokeDasharray="5 4" strokeWidth="1.5" /></>}
    {lab && lab.map((l, i) => l && <text key={i} x={i * bw + bw / 2} y={h - 2} textAnchor="middle" fontFamily="Inter" fontSize="10" fill="#64768A">{l}</text>)}
  </svg>
}

function Calib() {
  const h = 120, X = c => 34 + c / 8 * (W - 50), Y = n => h - 20 - n / 560 * (h - 30)
  return <svg width={W} height={h} style={{ display: 'block' }}>
    <line x1="34" x2={W - 10} y1={h - 20} y2={h - 20} stroke="#DDE3E8" /><line x1="34" x2="34" y1="6" y2={h - 20} stroke="#DDE3E8" />
    <polyline points={CAL.map(([c, n]) => X(c) + ',' + Y(n)).join(' ')} fill="none" stroke="#18334A" strokeWidth="1.5" />
    {CAL.map(([c, n]) => <circle key={c} cx={X(c)} cy={Y(n)} r="3.5" fill="#18334A" />)}
    <path d={`M${X(3.09)} ${h - 20}V${Y(F_MEAN)}H34`} stroke="#C58A1E" strokeDasharray="4 3" fill="none" />
    <circle cx={X(3.09)} cy={Y(F_MEAN)} r="5.5" fill="#C58A1E" stroke="#fff" strokeWidth="2" />
    <text x={X(3.09) + 9} y={Y(F_MEAN) + 4} fontFamily="Inter" fontSize="11" fontWeight="700" fill="#975A00">{F_MEAN.toFixed(1)} → 3.09 pg/mL</text>
    {[0, 2, 4, 6, 8].map(c => <text key={c} x={X(c)} y={h - 6} textAnchor="middle" fontFamily="Inter" fontSize="10" fill="#64768A">{c}</text>)}
    <text x="30" y="12" textAnchor="end" fontFamily="Inter" fontSize="10" fill="#64768A">560</text>
    <text x={W - 10} y={h - 24} textAnchor="end" fontFamily="Inter" fontSize="10" fill="#64768A">pg/mL</text>
  </svg>
}

function Dots({ vals, h = 70, meanLine }) {
  const mn = Math.min(...vals) - .05, mx = Math.max(...vals) + .05, X = i => 10 + i * (W - 20) / (vals.length - 1), Y = v => h - 8 - (v - mn) / (mx - mn) * (h - 16)
  const m = mean(vals), s = sd(vals)
  return <svg width={W} height={h} style={{ display: 'block' }}>
    <rect x="0" y={Y(m + s)} width={W} height={Y(m - s) - Y(m + s)} fill="#EDF4FA" />
    {meanLine && <line x1="0" x2={W} y1={Y(m)} y2={Y(m)} stroke="#3678AD" strokeDasharray="3 3" />}
    {vals.map((v, i) => <circle key={i} cx={X(i)} cy={Y(v)} r="3.5" fill="#18334A" />)}
  </svg>
}

const Tbl = ({ head, rows, hl }) => <table style={{ marginTop: 4 }}><thead><tr>{head.map((h, i) => <th key={i} className={i ? 'num' : ''}>{h}</th>)}</tr></thead>
  <tbody>{rows.map((r, i) => <tr key={i} style={hl === i ? { background: '#FFF8EA' } : null}>{r.map((c, j) => <td key={j} className={j ? 'num' : ''} style={{ padding: '6px 10px', fontSize: 12.5 }}>{c}</td>)}</tr>)}</tbody></table>
const Lab = ({ children }) => <p className="dsub" style={{ fontWeight: 650, color: 'var(--ink2)', margin: '12px 0 6px' }}>{children}</p>
const Ok = ({ ok = true, children }) => <span className={`pill ps ${ok ? 's-ok' : 's-wa'}`}>{children}</span>

function Body({ id, draw }) {
  if (id === 'draw') {
    const i = draw, v = HISTORY.ptau[i], dl = DELTAS[i]
    return <>
      <Tbl head={['Field', 'Value']} rows={[['Collected', HISTORY.dates[i] + (i === 6 ? ' (4 days late)' : '')], ['p-tau217', v.toFixed(2) + ' pg/mL'], ['Change vs baseline', (dl >= 0 ? '+' : '') + dl.toFixed(1) + '%'], ['Within RCV 14.3%', Math.abs(dl) <= 14.3 ? 'Yes' : 'No'], ['Quality check', 'Passed'], ['Reader · lot', i < 5 ? '0428 · L24-0961' : '0428 · L24-1187'], ['Released', i === 8 ? 'Not yet' : 'Yes · no action needed']]} />
      <Lab>Where this draw sits</Lab>
      <Bars vals={DELTAS} line={14.3} hi={[i]} lab={HISTORY.dates.map(d => d.split(' ')[1])} h={80} />
    </>
  }
  if (id === 'value') return <>
    <Lab>Molecule counts per image field (48 of 48 imaged)</Lab>
    <Bars vals={FIELDS} h={64} />
    <div className="row2 dsub" style={{ gap: 14, marginTop: 4 }}><span>Mean {F_MEAN.toFixed(1)} / field</span><span>CV {F_CV.toFixed(1)}%</span><span>Range {Math.round(Math.min(...FIELDS))}–{Math.round(Math.max(...FIELDS))}</span></div>
    <Lab>Converted with lot L24-1187 calibration curve</Lab>
    <Calib />
  </>
  if (id === 'baseline') return <>
    <Tbl head={['Draw', 'p-tau217', 'QC', 'Use']} hl={3} rows={[['Jun 2', '2.58', 'Pass', 'Baseline'], ['Jun 16', '2.66', 'Pass', 'Baseline'], ['Jun 30', '2.62', 'Pass', 'Baseline'], ['Dec 1', '3.09', 'Pass', 'Current']]} />
    <div className="calc" style={{ marginTop: 10 }}>baseline = mean(2.58, 2.66, 2.62) = 2.62<br />Δ = (3.09 − 2.62) / 2.62 = +17.9%</div>
    <p className="dsub" style={{ marginTop: 8 }}>Baseline is fixed at enrolment by protocol (first 3 draws, 14 days apart).</p>
  </>
  if (id === 'rcv') {
    const pct = v => Math.min(100, v / 22 * 100)
    return <>
      <div className="calc">RCV = √2 × 1.96 × √(CVa² + CVi²)<br />&nbsp;&nbsp;&nbsp;&nbsp;= 2.77 × √({CTRL_CV.toFixed(1)}² + 3.0²) = 14.3%</div>
      <Lab>CVa: assay imprecision · 20 control runs, lot L24-1187</Lab>
      <Dots vals={CTRL} meanLine />
      <div className="row2 dsub" style={{ gap: 14 }}><span>Control mean {mean(CTRL).toFixed(2)} pg/mL</span><span>SD {sd(CTRL).toFixed(3)}</span><span><b>CV {CTRL_CV.toFixed(1)}%</b></span></div>
      <Lab>CVi: within-person biological variation</Lab>
      <p className="dsub">3.0% · published reference value for plasma p-tau217 (synthetic citation for this demo).</p>
      <Lab>Change vs threshold</Lab>
      <div style={{ position: 'relative', height: 34, marginTop: 4 }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 10, height: 10, borderRadius: 5, background: '#EEF1F4' }} />
        <div style={{ position: 'absolute', left: 0, width: pct(14.3) + '%', top: 10, height: 10, borderRadius: 5, background: 'var(--ok100)' }} />
        <div style={{ position: 'absolute', left: pct(14.3) + '%', top: 4, bottom: 4, width: 2, background: '#C58A1E' }} />
        <div style={{ position: 'absolute', left: `calc(${pct(17.9)}% - 7px)`, top: 8, width: 14, height: 14, borderRadius: '50%', background: '#C58A1E', border: '2px solid #fff' }} />
      </div>
      <div className="row2 dsub" style={{ justifyContent: 'space-between' }}><span>0%</span><span style={{ color: 'var(--wa)', fontWeight: 650 }}>RCV 14.3% · Δ 17.9%</span><span>22%</span></div>
    </>
  }
  if (id === 'others') return <>
    <Tbl head={['Analyte', 'Baseline', 'Dec 1', 'Δ', 'RCV', '']} rows={[
      ['NfL (pg/mL)', '18.4', '19.1', '+3.8%', '21.8%', <Ok>Within</Ok>],
      ['GFAP (pg/mL)', '142', '147', '+3.5%', '18.6%', <Ok>Within</Ok>],
      ['Aβ42/40', '0.091', '0.089', '−2.2%', '9.5%', <Ok>Within</Ok>],
      ['p-tau217 (pg/mL)', '2.62', '3.09', '+17.9%', '14.3%', <Ok ok={false}>Above</Ok>]]} hl={3} />
    <p className="dsub" style={{ marginTop: 8 }}>All four analytes come from the same cartridge and image set, so a sample-handling problem would usually move all of them.</p>
  </>
  if (id === 'history') return <>
    <Lab>Change vs baseline for every draw (%), RCV line at +14.3%</Lab>
    <Bars vals={DELTAS} line={14.3} hi={[8]} lab={HISTORY.dates.map(d => d.split(' ')[1])} h={96} />
    <Tbl head={['Draw', 'Δ vs baseline', 'Within RCV']} rows={HISTORY.dates.slice(3).map((d, j) => { const i = j + 3; return [d + (i === 6 ? ' (late)' : ''), (DELTAS[i] >= 0 ? '+' : '') + DELTAS[i].toFixed(1) + '%', Math.abs(DELTAS[i]) <= 14.3 ? 'Yes' : 'No'] })} hl={5} />
  </>
  if (id === 'qc') return <>
    <Tbl head={['Check', 'Result', 'Limit']} rows={[['Sample volume', '52 µL', '≥ 40 µL'], ['Hemolysis index', '0.4', '≤ 1.0'], ['Image focus', '0.97', '≥ 0.90'], ['Fields imaged', '48', '48'], ['Count CV', F_CV.toFixed(1) + '%', '≤ 8%'], ['Calibrators', '2 of 2', '±5%'], ['Temperature', '22.4 °C', '15–30 °C'], ['Cartridge lot', 'L24-1187', 'In date']]} />
    <Lab>Image fields (thumbnails, simulated)</Lab>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12,1fr)', gap: 3 }}>{FIELDS.map((v, i) => <span key={i} style={{ height: 22, borderRadius: 3, background: `rgba(54,120,173,${0.45 + (v - 212) / 40})` }} />)}</div>
  </>
  if (id === 'protocol') return <>
    <div style={{ borderLeft: '3px solid var(--blue)', padding: '8px 12px', background: '#F7FAFD', fontSize: 13, lineHeight: 1.55 }}>
      <b>§6.2 Out-of-range serial results.</b> When a participant's biomarker value exceeds their reference change value on a single draw, and the sample passed quality control, the site investigator should consider a confirmatory repeat draw within 7–14 days before any change to study procedures. The decision and its rationale are documented by the investigator.
    </div>
    <p className="dsub" style={{ marginTop: 8 }}>Synthetic protocol text written for this demo.</p>
    <Lab>Why the AI matched this section</Lab>
    <div className="row2" style={{ gap: 6, flexWrap: 'wrap' }}><Ok ok={false}>Single draw above RCV [3]</Ok><Ok>QC passed [6]</Ok><Ok>Prior draws within RCV [5]</Ok></div>
  </>
  return null
}

/* ---------- popup ---------- */
export function EvidencePop({ id, draw, anchor, verified, onVerify, onClose, onOpen }) {
  const ref = useRef(null)
  const [pos, setPos] = useState({ left: -9999, top: 0 })
  const C = id === 'draw' ? { n: null, title: `p-tau217 draw · ${HISTORY.dates[draw]}`, src: 'Patient record IL-0428 · reader 0428' } : CLAIMS[id]
  useLayoutEffect(() => {
    if (!anchor || !ref.current) return
    const r = anchor.getBoundingClientRect(), w = ref.current.offsetWidth, h = ref.current.offsetHeight
    let left = r.left - w - 14
    if (left < 12) left = Math.min(window.innerWidth - w - 12, r.right + 14)
    const top = Math.max(12, Math.min(r.top - 24, window.innerHeight - h - 12))
    setPos({ left, top })
  }, [anchor, id, draw])
  useEffect(() => {
    const k = e => e.key === 'Escape' && onClose()
    const c = e => { if (ref.current && !ref.current.contains(e.target) && !(anchor && anchor.contains(e.target))) onClose() }
    window.addEventListener('keydown', k); setTimeout(() => window.addEventListener('mousedown', c), 0)
    return () => { window.removeEventListener('keydown', k); window.removeEventListener('mousedown', c) }
  }, [anchor])
  return <div ref={ref} className="evpop" role="dialog" aria-label={C.title} style={pos}>
    <div className="row2" style={{ gap: 8, alignItems: 'flex-start' }}>
      {C.n && <span className="evn">{C.n}</span>}
      <div className="sp"><b style={{ fontSize: 14.5 }}>{C.title}</b><div className="dsub" style={{ fontSize: 12 }}>{C.src}</div></div>
      <button className="btn sm sec2" style={{ padding: '0 8px' }} aria-label="Close" onClick={onClose}><Icon n="x" s={14} /></button>
    </div>
    <div style={{ marginTop: 6 }}><Body id={id} draw={draw} /></div>
    <div className="row2" style={{ gap: 8, marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--ln)' }}>
      <button className="btn sm sec2" onClick={onOpen}><Icon n="file" s={14} />Open full record</button>
      <span className="sp" />
      {id !== 'draw' && <button className={`btn sm ${verified ? 'okb' : 'pri'}`} onClick={onVerify}><Icon n="check" s={14} />{verified ? 'Verified' : 'Mark verified'}</button>}
    </div>
  </div>
}

/* claim span inside the AI summary */
export function Claim({ id, children, verified, active, onOpen }) {
  return <button className={`claim ${active ? 'on' : ''} ${verified ? 'ok' : ''}`} onClick={e => onOpen(id, e.currentTarget)}>
    {children}<sup className="evn">{verified ? '✓' : CLAIMS[id].n}</sup></button>
}
