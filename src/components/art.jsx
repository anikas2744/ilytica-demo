import React, { useEffect, useRef, useState } from 'react'

const BG = '#1E2A35', TB = '#2B3A47'

/* Cartridge drawn in a 220×90 local box */
export function Cart({ fill = 0, back = false, bg = BG }) {
  return <g>
    <rect x="0" y="0" width="220" height="90" rx="14" fill={back ? '#B8C3CC' : '#F3F6F8'} stroke="#8FA1B0" strokeWidth="2" />
    <rect x={back ? 206 : -4} y="31" width="18" height="28" rx="3" fill={bg} />
    {back ? <path d="M30 20h150M30 34h150M30 48h150M30 62h150" stroke="#A4B1BC" strokeWidth="2" /> : <>
      <rect x="112" y="12" width="92" height="24" rx="5" fill="#3678AD" />
      <text x="158" y="29" textAnchor="middle" fontFamily="Inter" fontSize="13" fontWeight="700" fill="#fff">ilytica</text>
      <circle cx="44" cy="45" r="18" fill="#fff" stroke="#8FA1B0" strokeWidth="2" /><circle cx="44" cy="45" r="7" fill="#DCE3E8" />
      <rect x="72" y="52" width="136" height="14" rx="7" fill="#fff" stroke="#8FA1B0" strokeWidth="1.5" />
      {fill > 0 && <rect x="74" y="54" width={132 * Math.min(fill, 1)} height="10" rx="5" fill="#9E3B33" />}
      <path d="M186 46v26" stroke="#3678AD" strokeWidth="3" />
    </>}
  </g>
}

const Pill = ({ x, y, w, t, bg, fg }) => <g>
  <rect x={x} y={y} width={w} height="30" rx="15" fill={bg} />
  <text x={x + w / 2} y={y + 20} textAnchor="middle" fontFamily="Inter" fontSize="14" fontWeight="650" fill={fg}>{t}</text>
</g>
const GREEN = '#2F9A5A', AMBER = '#E3A13B'
const Corners = ({ w, h }) => { const L = 22, m = 14; return <path d={`M${m} ${m + L}V${m}H${m + L}M${w - m - L} ${m}H${w - m}V${m + L}M${w - m} ${h - m - L}V${h - m}H${w - m - L}M${m + L} ${h - m}H${m}V${h - m - L}`} fill="none" stroke="rgba(255,255,255,.6)" strokeWidth="3" strokeLinecap="round" /> }
const Finger = ({ x, y, rot = -28 }) => <g transform={`translate(${x} ${y}) rotate(${rot})`}>
  <rect x="-19" y="-11" width="38" height="140" rx="19" fill="#DDAE92" /><rect x="-13" y="-7" width="26" height="22" rx="10" fill="#ECCBB6" />
</g>

/* ---------- camera scenes: background (simulated only) + overlay (always) ---------- */
export function sceneBg(kind, p) {
  const H = p.h
  if (kind === 'finger') return <g>
    <rect width="342" height={H} fill={BG} /><rect y={H * .48} width="342" height={H * .52} fill={TB} />
    <g transform="translate(70 62)"><Cart /></g>
    {p.detected ? <Finger x={114} y={107} /> : <Finger x={150} y={150} />}
  </g>
  if (kind === 'fill') return <g><rect width="342" height={H} fill={BG} /><rect y="70" width="342" height={H - 70} fill={TB} /></g>
  if (kind === 'insert') return <g>
    <rect width="342" height={H} fill={BG} /><rect y="118" width="342" height={H - 118} fill={TB} />
    <g transform={`translate(91 ${p.locked ? 96 : 38}) scale(.727)`}><Cart fill={.86} back={p.back} /></g>
    <rect x="46" y="128" width="250" height="96" rx="26" fill="#fff" stroke="#AFBDC9" strokeWidth="2" />
    <rect x="91" y="140" width="160" height="14" rx="7" fill="#4E5E6B" /><rect x="87" y="136" width="14" height="22" rx="3" fill="#3678AD" />
    <circle cx="171" cy="186" r="7" fill={p.locked ? '#3BAA6B' : '#8D9DAB'} />
  </g>
  if (kind === 'assist') {
    if (p.issue === 'fill') return sceneBg('fill', p)
    if (p.issue === 'finger') return sceneBg('finger', { ...p, detected: p.ok })
    return <g>
      <rect width="342" height={H} fill={BG} /><rect y="104" width="342" height={H - 104} fill={TB} />
      <g transform="translate(60 58)"><Cart fill={.86} back={!p.ok} /></g>
    </g>
  }
  return <rect width="342" height={H} fill={BG} />
}

export function sceneOverlay(kind, p) {
  const H = p.h
  if (kind === 'finger') return <g>
    <circle cx="114" cy="107" r="31" fill="none" stroke={p.detected ? '#5FD08F' : '#fff'} strokeWidth="4" strokeDasharray="7 6" />
    {p.detected ? <Pill x={194} y={H - 40} w={136} t="Finger on target" bg={GREEN} fg="#fff" /> : <Pill x={174} y={H - 40} w={156} t="Place finger here" bg="rgba(0,0,0,.55)" fg="#fff" />}
    <Corners w={342} h={H} />
  </g>
  if (kind === 'fill') {
    const lv = p.level || 0, x0 = 24, w = 294, fx = x0 + w * .86, end = x0 + 4 + (w - 8) * Math.min(lv, 1), ok = lv >= .86
    const col = ok ? '#4CC27F' : AMBER
    return <g>
      <rect x={x0} y="96" width={w} height="44" rx="22" fill="#F3F6F8" fillOpacity={p.real ? .85 : 1} stroke="#8FA1B0" strokeWidth="2" />
      {lv > .02 && <rect x={x0 + 4} y="100" width={Math.max(0, end - x0 - 4)} height="36" rx="18" fill="#9E3B33" />}
      <path d={`M${fx} 78v80`} stroke="#5AA2E0" strokeWidth="4" />
      <Pill x={fx - 46} y={42} w={92} t="Fill line" bg="#3678AD" fg="#fff" />
      {lv > .05 && <rect x={Math.max(x0, end - 34)} y="84" width={ok ? fx - end + 60 : 68} height="68" rx="12" fill="none" stroke={col} strokeWidth="3.5" strokeDasharray={ok ? '0' : '8 6'} />}
      {ok ? <Pill x={24} y={H - 42} w={152} t="Reached the line" bg={GREEN} fg="#fff" />
        : lv > .05 ? <Pill x={24} y={H - 42} w={156} t={lv > .6 ? 'About 1 more drop' : 'Keep going'} bg={AMBER} fg="#2A1A00" />
          : <Pill x={24} y={H - 42} w={196} t="Touch drop to the tip" bg="rgba(0,0,0,.55)" fg="#fff" />}
      <Corners w={342} h={H} />
    </g>
  }
  if (kind === 'insert') return <g>
    {!p.locked && <path d="M95 90v42" stroke={p.back ? AMBER : '#4CC27F'} strokeWidth="3" strokeDasharray="5 5" />}
    {!p.locked && <g><path d="M171 110v20" stroke="#fff" strokeWidth="3" strokeLinecap="round" /><path d="m163 122 8 10 8-10" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></g>}
    {p.locked ? <Pill x={182} y={H - 40} w={120} t="Locked in" bg={GREEN} fg="#fff" />
      : p.back ? <Pill x={160} y={H - 40} w={150} t="Notch doesn't match" bg={AMBER} fg="#2A1A00" />
        : <Pill x={160} y={H - 40} w={128} t="Notch lines up" bg={GREEN} fg="#fff" />}
    <Corners w={342} h={H} />
  </g>
  if (kind === 'assist') {
    const col = p.ok ? '#4CC27F' : AMBER
    if (p.issue === 'fill') return <g>{sceneOverlay('fill', { ...p, level: p.ok ? .88 : .6 })}</g>
    if (p.issue === 'finger') return <g>
      <circle cx="114" cy="107" r="31" fill="none" stroke={p.ok ? '#5FD08F' : '#fff'} strokeWidth="4" strokeDasharray="7 6" />
      {!p.ok && <rect x="120" y="120" width="70" height="70" rx="12" fill="none" stroke={AMBER} strokeWidth="3.5" />}
      {p.ok ? <Pill x={150} y={H - 40} w={168} t="Finger on target" bg={GREEN} fg="#fff" /> : <Pill x={150} y={H - 40} w={168} t="Finger is off the circle" bg={AMBER} fg="#2A1A00" />}
      <Corners w={342} h={H} />
    </g>
    return <g>
      <rect x={p.ok ? 46 : 250} y="74" width="44" height="58" rx="10" fill="none" stroke={col} strokeWidth="3.5" />
      {p.ok && <rect x="166" y="64" width="104" height="34" rx="8" fill="none" stroke={col} strokeWidth="3" />}
      {p.ok ? <Pill x={150} y={H - 44} w={168} t="Label up · notch left" bg={GREEN} fg="#fff" /> : <Pill x={150} y={H - 44} w={168} t="Notch on wrong side" bg={AMBER} fg="#2A1A00" />}
      <Corners w={342} h={H} />
    </g>
  }
  return null
}

/* ---------- reader device ---------- */
export function ReaderArt({ code = '0428', blink, screen }) {
  if (blink) return <svg viewBox="0 0 340 200" preserveAspectRatio="xMidYMid meet">
    <circle className="ring" style={{ transformOrigin: '170px 104px' }} cx="170" cy="104" r="80" fill="none" stroke="#E3A13B" strokeWidth="4" />
    <circle cx="170" cy="104" r="76" fill="#FCEBCB" opacity=".6" />
    <rect x="100" y="48" width="140" height="104" rx="26" fill="#fff" stroke="#AFBDC9" strokeWidth="2" />
    <rect x="120" y="64" width="100" height="40" rx="9" fill="#18334A" /><text x="170" y="90" textAnchor="middle" fontFamily="Inter" fontSize="15" fontWeight="700" fill="#fff">{screen || 'Test me'}</text>
    <circle cx="170" cy="124" r="8" fill="#E3A13B" className="dot" />
    <rect x="132" y="140" width="76" height="6" rx="3" fill="#8D9DAB" />
    <path d="M60 70l-18-10M56 104H36M60 138l-18 10M280 70l18-10M284 104h20M280 138l18 10" stroke="#E3A13B" strokeWidth="4" strokeLinecap="round" />
  </svg>
  return <svg viewBox="0 0 340 236" preserveAspectRatio="xMidYMid meet">
    <ellipse cx="170" cy="204" rx="110" ry="10" fill="#18334A" opacity=".07" />
    <rect x="70" y="52" width="200" height="146" rx="34" fill="#fff" stroke="#AFBDC9" strokeWidth="2" />
    <rect x="98" y="74" width="144" height="62" rx="12" fill="#18334A" /><text x="170" y="116" textAnchor="middle" fontFamily="Inter" fontSize="30" fontWeight="800" letterSpacing="5" fill="#fff">{code}</text>
    <circle cx="170" cy="160" r="7" fill="#3BAA6B" />
    <rect x="115" y="182" width="110" height="7" rx="3.5" fill="#8D9DAB" />
    <path d="M286 40a36 36 0 0 1 0 50M300 28a54 54 0 0 1 0 74M54 40a36 36 0 0 0 0 50M40 28a54 54 0 0 0 0 74" fill="none" stroke="#3678AD" strokeWidth="3" strokeLinecap="round" opacity=".6" />
  </svg>
}

/* ---------- instruction animations (video mode) and diagrams ---------- */
const ANIM_CSS = `
.fa{animation:fa 2.4s ease-in-out infinite}@keyframes fa{0%,100%{transform:translateY(-26px)}45%,60%{transform:translateY(0)}}
.fl{animation:fl 3s ease-in-out infinite}@keyframes fl{0%{transform:scaleX(.05)}70%,100%{transform:scaleX(1)}}
.ca{animation:ca 2.6s ease-in-out infinite}@keyframes ca{0%,15%{transform:translateY(-34px)}60%,100%{transform:translateY(0)}}
.fl-o{transform-origin:74px 0}`
export function HowTo({ step, playing = true }) {
  const ps = playing ? {} : { animationPlayState: 'paused' }
  return <svg viewBox="0 0 342 168" preserveAspectRatio="xMidYMid meet">
    <style>{ANIM_CSS}</style>
    <text x="18" y="28" fontFamily="Inter" fontSize="15" fontWeight="650" fill="#2B6496">How to do it</text>
    {step === 'finger' && <g>
      <g transform="translate(130 76) scale(.8)"><Cart bg="#EDF4FA" /></g>
      <g className="fa" style={ps}><g transform="rotate(-12 165 40)"><rect x="150" y="-14" width="30" height="58" rx="15" fill="#DDAE92" /><rect x="155" y="18" width="20" height="17" rx="8" fill="#ECCBB6" /></g></g>
    </g>}
    {step === 'fill' && <g>
      <rect x="40" y="70" width="262" height="36" rx="18" fill="#fff" stroke="#8FA1B0" strokeWidth="2" />
      <g transform="translate(44 74)"><rect className="fl fl-o" style={{ ...ps, transformOrigin: '0 0' }} width="214" height="28" rx="14" fill="#9E3B33" /></g>
      <path d="M262 58v60" stroke="#3678AD" strokeWidth="3" />
      <text x="262" y="134" textAnchor="middle" fontFamily="Inter" fontSize="13" fontWeight="650" fill="#2B6496">Stop at the line</text>
    </g>}
    {step === 'insert' && <g>
      <rect x="66" y="104" width="210" height="56" rx="18" fill="#fff" stroke="#AFBDC9" strokeWidth="2" />
      <rect x="111" y="112" width="120" height="10" rx="5" fill="#4E5E6B" />
      <g className="ca" style={ps}><g transform="translate(111 52) scale(.545)"><Cart fill={.86} bg="#EDF4FA" /></g></g>
    </g>}
    {step === 'prep' && <g>
      <g transform="translate(60 56) scale(.9)"><Cart bg="#EDF4FA" /></g>
      <text x="171" y="152" textAnchor="middle" fontFamily="Inter" fontSize="14" fill="#5E7184">Open a new cartridge</text>
    </g>}
  </svg>
}

export function Diagram({ step }) {
  const D = {
    prep: ['1. Wash hands with warm water', 'Warm hands bleed more easily'],
    finger: ['2. Press, hold 3 seconds', "You'll feel a small pinch"],
    fill: ['3. Fill to the blue line', 'Gently squeeze from the base'],
    insert: ['4. Slide in until it clicks', 'Blue label up, notch on the left'],
  }[step] || ['', '']
  return <svg viewBox="0 0 342 300" preserveAspectRatio="xMidYMid meet">
    <rect x="20" y="20" width="302" height="200" rx="18" fill="#EDF4FA" />
    {step === 'prep' && <g transform="translate(110 50)"><path d="M60 20c-20 30-30 50-30 70a30 30 0 0 0 60 0c0-20-10-40-30-70z" fill="#B3CFE6" stroke="#3678AD" strokeWidth="3" /><path d="M10 140h100" stroke="#3678AD" strokeWidth="4" strokeLinecap="round" /></g>}
    {step === 'finger' && <g><g transform="translate(60 92)"><Cart bg="#EDF4FA" /></g>
      <circle cx="104" cy="137" r="30" fill="none" stroke="#2F9A5A" strokeWidth="4" />
      <path d="M104 92V48" stroke="#18334A" strokeWidth="4" strokeLinecap="round" /><path d="m92 80 12 14 12-14" fill="none" stroke="#18334A" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <text x="140" y="60" fontFamily="Inter" fontSize="17" fontWeight="650" fill="#18334A">Press here</text></g>}
    {step === 'fill' && <g><rect x="40" y="100" width="262" height="40" rx="20" fill="#fff" stroke="#8FA1B0" strokeWidth="2" /><rect x="44" y="104" width="214" height="32" rx="16" fill="#9E3B33" /><path d="M262 80v80" stroke="#3678AD" strokeWidth="4" /><text x="262" y="72" textAnchor="middle" fontFamily="Inter" fontSize="15" fontWeight="650" fill="#18334A">Fill line</text></g>}
    {step === 'insert' && <g><g transform="translate(91 44) scale(.727)"><Cart fill={.86} bg="#EDF4FA" /></g>
      <rect x="46" y="134" width="250" height="70" rx="22" fill="#fff" stroke="#AFBDC9" strokeWidth="2" /><rect x="91" y="146" width="160" height="14" rx="7" fill="#4E5E6B" /><rect x="87" y="142" width="14" height="22" rx="3" fill="#3678AD" />
      <path d="M171 112v20" stroke="#18334A" strokeWidth="4" strokeLinecap="round" /></g>}
    <text x="171" y="256" textAnchor="middle" fontFamily="Inter" fontSize="21" fontWeight="700" fill="#18334A">{D[0]}</text>
    <text x="171" y="284" textAnchor="middle" fontFamily="Inter" fontSize="16" fill="#5E7184">{D[1]}</text>
  </svg>
}

/* ---------- charts ---------- */
export function useSize(ref) {
  const [s, set] = useState({ w: 0, h: 0 })
  useEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) => set({ w: e.contentRect.width, h: e.contentRect.height }))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [ref])
  return s
}

export function LineChart({ data, base, rcv, lo, hi, ticks, dec = 1, large, flag, height = 84, showLast = true, onPoint, sel }) {
  const ref = useRef(null)
  const { w: W } = useSize(ref)
  const H = height
  const ml = large ? 42 : 34, mr = large ? 28 : 10, mt = 10, mb = large ? 24 : 16
  const X = i => ml + i * (W - ml - mr) / Math.max(1, data.length - 1)
  const Y = v => mt + (hi - v) / (hi - lo) * (H - mt - mb)
  return <div ref={ref} style={{ height: H, width: '100%' }}>
    {W > 0 && <svg width={W} height={H}>
      <rect x={ml} y={Y(base[1])} width={W - ml - mr} height={Y(base[0]) - Y(base[1])} fill="#DCEAF5" />
      {ticks.map(t => <g key={t}><line x1={ml} x2={W - mr} y1={Y(t)} y2={Y(t)} stroke="#E6EBEF" /><text x={ml - 6} y={Y(t) + 4} textAnchor="end" fontFamily="Inter" fontSize={large ? 11 : 10} fill="#64768A">{t.toFixed(dec)}</text></g>)}
      <line x1={ml} x2={W - mr} y1={Y(base[2])} y2={Y(base[2])} stroke="#3678AD" strokeWidth="1.2" strokeDasharray="3 3" />
      <line x1={ml} x2={W - mr} y1={Y(rcv)} y2={Y(rcv)} stroke="#C58A1E" strokeWidth="1.5" strokeDasharray="5 4" />
      <polyline points={data.map((p, i) => X(i) + ',' + Y(p.v)).join(' ')} fill="none" stroke="#18334A" strokeWidth="2" />
      {data.map((p, i) => { const last = i === data.length - 1 && showLast; return <g key={i}>
        <circle cx={X(i)} cy={Y(p.v)} r={last && large ? 5.5 : 3.5} fill={p.late ? '#fff' : last && flag ? '#C58A1E' : '#18334A'} stroke={p.late ? '#C58A1E' : '#fff'} strokeWidth={p.late ? 2 : 1.5} />
        {large && <text x={X(i)} y={H - 6} textAnchor="middle" fontFamily="Inter" fontSize="11" fill="#64768A">{p.d}</text>}
        {sel === i && <circle cx={X(i)} cy={Y(p.v)} r="9" fill="none" stroke="#3678AD" strokeWidth="2" />}
        {onPoint && <circle cx={X(i)} cy={Y(p.v)} r="12" fill="transparent" style={{ cursor: 'pointer' }} onClick={e => onPoint(i, e.currentTarget)}><title>{p.d}: {p.v} · click for source</title></circle>}
      </g> })}
      {large && <>
        {showLast && <text x={X(data.length - 1) - 10} y={Y(data.at(-1).v) + 4} textAnchor="end" fontFamily="Inter" fontSize="12" fontWeight="700" fill={flag ? '#975A00' : '#18334A'}>{data.at(-1).v.toFixed(2)}</text>}
        <text x={ml + 6} y={Y(rcv) - 6} fontFamily="Inter" fontSize="11" fontWeight="600" fill="#975A00">RCV +14.3% · {rcv.toFixed(2)}</text>
        <text x={ml + 16} y={Y(base[2]) + 16} fontFamily="Inter" fontSize="11" fontWeight="600" fill="#2B6496">Baseline {base[2].toFixed(2)}</text>
      </>}
    </svg>}
  </div>
}

export function Spark({ pts, flag }) {
  const W = 70, H = 28, mn = Math.min(...pts), mx = Math.max(...pts), r = mx - mn || 1
  const xy = pts.map((v, i) => [2 + i * (W - 4) / (pts.length - 1), H - 3 - (v - mn) / r * (H - 6)])
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><polyline points={xy.map(p => p.join(',')).join(' ')} fill="none" stroke="#64768A" strokeWidth="1.6" /><circle cx={xy.at(-1)[0]} cy={xy.at(-1)[1]} r="3" fill={flag ? '#C58A1E' : '#2B7A4B'} /></svg>
}
