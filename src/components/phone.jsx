import React, { useEffect, useRef, useState } from 'react'
import { useStore } from '../store.jsx'
import { Icon, StatusBar } from './ui.jsx'
import { sceneBg, sceneOverlay } from './art.jsx'

export function Phone({ children, dark, className = '', full }) {
  return <div className={`ph ${dark ? 'dk' : ''} ${full ? 'full' : ''} ${className}`}><StatusBar />{children}<i className="hb" /></div>
}

export function AppBar({ left, right }) { return <div className="ab">{left}{right}</div> }
export const Wordmark = ({ children = 'ilytica' }) => <span className="wm">{children}</span>
export const BackBtn = ({ onClick, label = 'Back', icon = 'chevL' }) => <button className="back" onClick={onClick}><Icon n={icon} s={28} />{label}</button>
export const HelpBtn = ({ onClick }) => <button className="hp" onClick={onClick}><Icon n="help" s={20} />Help</button>

/* in-phone notification banner for the first unread inbox item */
export function Banner({ role, onOpen }) {
  const { s, up } = useStore()
  const n = s.inbox[role].find(x => !x.read)
  useEffect(() => {
    if (!n) return
    const t = setTimeout(() => up(d => { d.inbox[role].forEach(x => { x.read = true }) }), 9000)
    return () => clearTimeout(t)
  }, [n && n.id])
  if (!n) return null
  return <button className="notif" onClick={() => { up(d => { d.inbox[role].forEach(x => { x.read = true }) }); onOpen && onOpen(n) }}>
    <div className="row2" style={{ gap: 10 }}>
      <span style={{ width: 34, height: 34, borderRadius: 9, background: n.urgent ? 'var(--bd)' : 'var(--blue)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 18 }}>i</span>
      <span style={{ fontSize: 15, fontWeight: 650, color: 'var(--ink2)' }}>ilytica</span><span className="sp" /><span style={{ fontSize: 14, color: 'var(--ink3)' }}>{n.t}</span>
    </div>
    <p style={{ fontSize: role === 'patient' ? 21 : 17, fontWeight: 700, marginTop: 8, lineHeight: 1.25 }}>{n.title}</p>
    {n.body && <p style={{ fontSize: role === 'patient' ? 18 : 15, color: 'var(--ink2)', marginTop: 2, lineHeight: 1.4 }}>{n.body}</p>}
  </button>
}

export function Sheet({ children, onClose }) {
  return <div className="sheet" onClick={onClose}><div onClick={e => e.stopPropagation()}>{children}</div></div>
}

/* speech guidance */
export function useSpeak() {
  const { s } = useStore()
  return (text) => {
    if (!s.patient.audio || !('speechSynthesis' in window)) return
    try { window.speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = .92; window.speechSynthesis.speak(u) } catch (e) { /* ignore */ }
  }
}
export const buzz = (p = 120) => { try { navigator.vibrate && navigator.vibrate(p) } catch (e) { /* ignore */ } }

/* camera: real feed with overlays when allowed, otherwise a simulated scene */
export function Cam({ kind, p = {}, height = 200, liveLabel = 'Live', dotColor, who }) {
  const { s } = useStore()
  const want = s.toggles.camera
  const vref = useRef(null)
  const [st, setSt] = useState('idle')
  useEffect(() => {
    if (!want) { setSt('idle'); return }
    let stream, cancelled = false
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { setSt('denied'); return }
    setSt('asking')
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false })
      .then(x => {
        if (cancelled) { x.getTracks().forEach(t => t.stop()); return }
        stream = x
        if (vref.current) { vref.current.srcObject = x; vref.current.play().catch(() => { }) }
        setSt('on')
      })
      .catch(() => !cancelled && setSt('denied'))
    return () => { cancelled = true; if (stream) stream.getTracks().forEach(t => t.stop()) }
  }, [want])
  const real = want && st === 'on'
  const h = height, P = { ...p, h, real }
  const chip = who ? `${who} · ${real ? 'live camera' : 'simulated'}` : real ? 'Live camera · guidance simulated' : st === 'denied' ? 'Camera off · simulated' : 'Simulated camera'
  return <div className="cam" style={{ height }}>
    {want && <video ref={vref} muted playsInline autoPlay style={{ opacity: real ? 1 : 0 }} />}
    <svg viewBox={`0 0 342 ${h}`} preserveAspectRatio="xMidYMid slice">
      {!real && sceneBg(kind, P)}
      {real && <rect width="342" height={h} fill="rgba(0,0,0,.18)" />}
      {sceneOverlay(kind, P)}
    </svg>
    <span className="sim">{chip}</span>
    <span className="live"><span className="dot" style={dotColor ? { background: dotColor, animation: 'none' } : null} />{liveLabel}</span>
  </div>
}
