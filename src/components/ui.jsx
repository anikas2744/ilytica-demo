import React from 'react'

const P = {
  check: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', minus: '<path d="M5 12h14"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  phoneX: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/><path d="m22 2-6 6M16 2l6 6"/>',
  msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/>',
  arrR: '<path d="M5 12h14M12 5l7 7-7 7"/>', chevR: '<path d="m9 18 6-6-6-6"/>', chevL: '<path d="m15 18-6-6 6-6"/>', chevD: '<path d="m6 9 6 6 6-6"/>',
  faceid: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01M12 9v3h-1"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  wifiOff: '<path d="M12 20h.01M8.5 16.43a5 5 0 0 1 7 0M2 8.82a15 15 0 0 1 4.17-2.65M10.66 5c4.01-.36 8.14.9 11.34 3.76M16.85 11.25a10 10 0 0 1 2.22 1.68M5 13a10 10 0 0 1 5.24-2.76M2 2l20 20"/>',
  wifi: '<path d="M12 20h.01M2 8.82a15 15 0 0 1 20 0M5 12.86a10 10 0 0 1 14 0M8.5 16.43a5 5 0 0 1 7 0"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  play: '<path d="m7 4 13 8-13 8V4z"/>', pause: '<path d="M8 4v16M16 4v16"/>',
  vol: '<path d="M11 5 6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"/>',
  video: '<path d="m16 13 5.22 3.48a.5.5 0 0 0 .78-.42V7.87a.5.5 0 0 0-.75-.43L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
  user: '<circle cx="12" cy="7" r="4"/><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3ZM12 9v4M12 17h.01"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M8 16H3v5"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  settings: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  drop: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
  reader: '<rect x="3" y="5" width="18" height="15" rx="4"/><rect x="7" y="8" width="10" height="5" rx="1"/><path d="M9 17h6"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M9 13h6M9 17h4"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  steth: '<path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6 6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
  vibrate: '<path d="m2 8 2 2-2 2 2 2-2 2M22 8l-2 2 2 2-2 2 2 2"/><rect x="8" y="5" width="8" height="14" rx="1"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  signal: '<path d="M2 20h.01M7 20v-4M12 20v-8M17 20V8M22 4v16"/>',
  battery: '<rect x="2" y="7" width="17" height="10" rx="2.5"/><rect x="4" y="9" width="12" height="6" rx="1" fill="currentColor" stroke="none"/><path d="M22 11v2"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
  book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2zM22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  hand: '<path d="M18 11V6a2 2 0 0 0-4 0M14 10V4a2 2 0 0 0-4 0v2M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
  rotate: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
}

export function Icon({ n, s = 24, style, className = '' }) {
  return <span className={'ic ' + className} style={{ width: s, height: s, ...style }} aria-hidden="true"
    dangerouslySetInnerHTML={{ __html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[n] || ''}</svg>` }} />
}

export function Btn({ kind = 'pri', size = 'xl', icon, right, children, className = '', style, iconSize, ...rest }) {
  const is = iconSize || (size === 'xl' || size === 'lg2' ? 28 : size === 'md' ? 22 : 16)
  return <button className={`btn ${size} ${kind} ${className}`} style={style} {...rest}>
    {icon && <Icon n={icon} s={is} />}{children}{right && <Icon n={right} s={is} />}
  </button>
}

export const Switch = ({ on, onChange, small, label }) =>
  <button role="switch" aria-checked={!!on} aria-label={label} className={`sw ${small ? 's' : ''} ${on ? 'on' : ''}`} onClick={e => { e.stopPropagation(); onChange && onChange(!on) }} />

export function Seg({ options, value, onChange, className = 'seg', style, itemStyle }) {
  return <div className={className} style={style} role="tablist">
    {options.map(o => {
      const [v, label, icon, cls] = Array.isArray(o) ? o : [o, o]
      return <button key={v} role="tab" aria-selected={value === v} className={`${value === v ? 'on' : ''} ${cls || ''}`} style={itemStyle} onClick={() => onChange(v)}>
        {icon && <Icon n={icon} s={16} />}{label}</button>
    })}
  </div>
}

export const Steps = ({ n, cur }) => <div className="steps">{Array.from({ length: n }, (_, i) => <i key={i} className={i < cur ? 'dn' : i === cur ? 'on' : ''} />)}</div>

export function Check({ state = 'nt', icon, title, sub, size = 36 }) {
  const ic = icon || (state === 'ok' ? 'check' : state === 'bd' ? 'x' : state === 'spin' ? 'refresh' : 'clock')
  return <div className="chk">
    <span className={`cb ${state}`} style={{ width: size, height: size }}><Icon n={ic} s={size * .56} /></span>
    <div><div className="ct1">{title}</div>{sub && <div className="ct2">{sub}</div>}</div>
  </div>
}

export const Choice = ({ on, onClick, children, style }) =>
  <button className={`ch ${on ? 'on' : ''}`} onClick={onClick} style={style} role="radio" aria-checked={!!on}><span className="rd" />{children}</button>

export function StatusBar() {
  return <div className="sb"><span>9:41</span><span className="sbi"><Icon n="signal" s={18} /><Icon n="wifi" s={18} /><Icon n="battery" s={26} /></span></div>
}

export function Stepper({ value, onChange, min = 0, max = 99, fmt = v => v }) {
  return <span className="stp">
    <button aria-label="Decrease" onClick={() => onChange(Math.max(min, value - 1))}>−</button>
    <b>{fmt(value)}</b>
    <button aria-label="Increase" onClick={() => onChange(Math.min(max, value + 1))}>+</button>
  </span>
}

export const DECISIONS = {
  none: { label: 'No action needed', short: 'No action', icon: 'check', cls: 'r-ok', tone: 'ok', patient: 'No action needed', sub: 'Your doctor says your care plan stays the same.' },
  monitor: { label: 'Keep monitoring', short: 'Keep monitoring', icon: 'minus', cls: 'r-mn', tone: 'nt', patient: 'Keep your regular tests', sub: 'Your doctor will keep watching your results.' },
  repeat: { label: 'Repeat test', short: 'Repeat test', icon: 'info', cls: 'r-in', tone: 'in', patient: 'Dr. Chen would like one more test', sub: 'One more test helps your doctor compare.' },
  visit: { label: 'Schedule visit', short: 'Schedule visit', icon: 'steth', cls: 'r-vs', tone: 'vs', patient: 'Please schedule a visit', sub: 'Your doctor would like to see you.' },
  attention: { label: 'Needs attention', short: 'Needs attention', icon: 'x', cls: 'r-bd', tone: 'bd', patient: 'Your care team will call you today', sub: 'Please keep your phone nearby.' },
}
export const TONE = {
  ok: { bg: 'var(--ok50)', bd: 'var(--ok100)', fg: '#1D5A36', solid: 'var(--ok)' },
  nt: { bg: '#EEF1F4', bd: 'var(--ln)', fg: 'var(--navy)', solid: '#5D7385' },
  in: { bg: 'var(--b50)', bd: 'var(--b100)', fg: 'var(--navy)', solid: 'var(--blue)' },
  vs: { bg: 'var(--vs50)', bd: '#E1D2EF', fg: '#4F2C6E', solid: 'var(--vs)' },
  bd: { bg: 'var(--bd50)', bd: 'var(--bd100)', fg: '#7A1A14', solid: 'var(--bd)' },
}
