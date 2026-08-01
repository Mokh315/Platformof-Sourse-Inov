export const Card = ({ title, actions, children, pad = true }) => (
  <section className="card">
    {(title || actions) && <header className="card-h"><h3>{title}</h3><div className="spacer" />{actions}</header>}
    <div className={pad ? 'card-b' : ''}>{children}</div>
  </section>
)

export const Stat = ({ label, value, sub, color = 'var(--s1)' }) => (
  <div className="stat"><i style={{ background:color }} />
    <div className="lab">{label}</div><div className="val">{value}</div>
    {sub && <div className="sub">{sub}</div>}</div>
)

export const Tag = ({ children, kind = 'gray' }) => <span className={'tag ' + kind}>{children}</span>

export const Meter = ({ value, target }) => (
  <div className="meter"><i style={{ width: Math.min(100, value / (target || 1) * 100) + '%' }} /></div>
)

export const Modal = ({ title, children, footer, onClose, wide }) => (
  <div className="modal-bg" onClick={e => e.target === e.currentTarget && onClose()}>
    <div className={'modal' + (wide ? ' wide' : '')}>
      <header className="modal-h"><h3>{title}</h3><button className="x" onClick={onClose}>✕</button></header>
      <div className="modal-b">{children}</div>
      {footer && <footer className="modal-f">{footer}</footer>}
    </div>
  </div>
)

export const Empty = ({ icon = '📭', children }) => (
  <div className="empty"><div className="big">{icon}</div>{children}</div>
)

export const Bars = ({ data }) => {
  const max = Math.max(1, ...data.map(d => d.v))
  return <div className="bars">{data.map(d => (
    <div className="bar-row" key={d.k}>
      <span title={d.k}>{d.k}</span>
      <div className="bar-track"><i style={{ width: d.v / max * 100 + '%', background: d.c || 'var(--s1)' }} /></div>
      <b>{d.v}</b>
    </div>))}</div>
}
