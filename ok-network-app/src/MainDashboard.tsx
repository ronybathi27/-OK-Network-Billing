import { useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'
import './MainDashboard.css'

type CustomerRow = Record<string, unknown>

function Icon({ name, size = 30 }: { name: string; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 48 48', fill: 'none', stroke: 'currentColor', strokeWidth: 2.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const }
  const paths: Record<string, React.ReactNode> = {
    people: <><circle cx="17" cy="16" r="7"/><circle cx="32" cy="17" r="6"/><path d="M4 39c0-8 5-13 13-13s13 5 13 13"/><path d="M29 28c7-1 14 3 15 11"/></>,
    check: <><circle cx="24" cy="24" r="19"/><path d="m14 24 7 7 14-15"/></>,
    calendar: <><rect x="6" y="9" width="36" height="33" rx="5"/><path d="M15 5v9M33 5v9M6 18h36M15 26h6M27 26h6M15 34h6"/><path d="m28 34 3 3 6-7"/></>,
    stop: <><circle cx="24" cy="24" r="19"/><path d="m14 14 20 20"/></>,
    wallet: <><rect x="5" y="12" width="38" height="29" rx="5"/><path d="M5 17 34 6l8 6M30 26h13v9H30a4 4 0 0 1 0-9Z"/></>,
    receipt: <><path d="M10 5h28v38l-6-4-8 4-8-4-6 4z"/><path d="M17 16h14M17 24h14M17 32h8"/></>,
    today: <><rect x="5" y="8" width="38" height="35" rx="5"/><path d="M15 4v9M33 4v9M5 18h38M15 29l6 6 12-12"/></>,
    network: <><path d="M24 5v10M11 40v-8h26v8M24 15 11 27M24 15l13 12"/><circle cx="24" cy="12" r="6"/><circle cx="11" cy="34" r="6"/><circle cx="37" cy="34" r="6"/></>,
    server: <><rect x="5" y="6" width="38" height="14" rx="4"/><rect x="5" y="28" width="38" height="14" rx="4"/><path d="M12 13h2M12 35h2M21 13h14M21 35h14"/></>,
    router: <><rect x="5" y="24" width="38" height="17" rx="5"/><path d="M14 24V8M34 24V8M10 15l4-7 4 7M30 15l4-7 4 7M14 33h2M23 33h2M32 33h2"/></>,
    bolt: <path d="m27 3-17 24h12l-2 18 18-26H26z"/>,
    calendarSmall: <><rect x="5" y="8" width="38" height="35" rx="5"/><path d="M15 4v9M33 4v9M5 18h38"/></>,
  }
  return <svg {...common}>{paths[name] || paths.bolt}</svg>
}

const expiryOf = (row: CustomerRow) => {
  const value = row.expiry_date ?? row.expiryDate ?? row.expire_date ?? row.connection_expiry
  if (!value) return null
  const date = new Date(String(value))
  return Number.isNaN(date.getTime()) ? null : date
}
const customerIdOf = (row: CustomerRow) => String(row.customer_id ?? row.customer_code ?? row.id ?? '—')
const packageOf = (row: CustomerRow) => String(row.package_name ?? row.package ?? '—')

export default function MainDashboard() {
  const [customers, setCustomers] = useState<CustomerRow[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let mounted = true
    const load = async () => {
      const { data, error } = await supabase.from('customers').select('*').order('created_at', { ascending: false })
      if (!mounted) return
      if (error) setLoadError(error.message)
      else setCustomers((data || []) as CustomerRow[])
      setLoading(false)
    }
    void load()
    return () => { mounted = false }
  }, [])

  const stats = useMemo(() => {
    const now = new Date()
    const total = customers.length
    const expired = customers.filter(row => {
      const status = String(row.status ?? '').toLowerCase()
      const expiry = expiryOf(row)
      return status === 'expired' || Boolean(expiry && expiry < now)
    }).length
    const suspended = customers.filter(row => String(row.status ?? '').toLowerCase() === 'suspended').length
    const active = customers.filter(row => {
      const status = String(row.status ?? '').toLowerCase()
      const expiry = expiryOf(row)
      return (status === 'active' || status === 'enabled') && !(expiry && expiry < now)
    }).length
    return { total, active, expired, suspended }
  }, [customers])

  const upcoming = useMemo(() => customers
    .map(row => ({ row, expiry: expiryOf(row) }))
    .filter((item): item is { row: CustomerRow; expiry: Date } => Boolean(item.expiry && item.expiry >= new Date()))
    .sort((a, b) => a.expiry.getTime() - b.expiry.getTime())
    .slice(0, 3), [customers])

  const recent = customers.slice(0, 5)
  const moneyCards = [
    { label: 'Total Monthly Collection', value: '—', caption: 'This Month Collection', change: 'Billing data unavailable', icon: 'wallet', tone: 'blue' },
    { label: 'Total Due', value: '—', caption: 'Total Outstanding', change: 'Billing data unavailable', icon: 'receipt', tone: 'purple' },
    { label: "Today's Collection", value: '—', caption: 'Collected Today', change: 'Billing data unavailable', icon: 'today', tone: 'green' },
  ]

  return <div className="main-dashboard">
    <div className="md-heading">
      <div className="md-heading-title"><span className="md-heading-icon"><Icon name="bolt" size={42}/></span><div><h1>Main Dashboard</h1><p>Overview of your network and business</p></div></div>
      <div className="md-date"><Icon name="calendarSmall" size={20}/><span>{new Date().toLocaleDateString('en-GB',{weekday:'long',day:'2-digit',month:'long',year:'numeric'})} <b>•</b> {new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}</span></div>
    </div>

    {loadError && <div className="md-alert">Customer data could not be loaded: {loadError}</div>}

    <section className="md-customer-grid">
      <article className="md-stat md-blue"><div className="md-stat-icon"><Icon name="people" size={58}/></div><div className="md-stat-copy"><h3>Total Customers</h3><strong>{loading ? '…' : stats.total.toLocaleString('en-BD')}</strong><p>Total Registered Customers</p></div></article>
      <article className="md-stat md-green"><div className="md-stat-icon"><Icon name="check" size={58}/></div><div className="md-stat-copy"><h3>Active Customers</h3><strong>{loading ? '…' : stats.active.toLocaleString('en-BD')}</strong><p>Currently Active</p></div></article>
      <article className="md-stat md-orange"><div className="md-stat-icon"><Icon name="calendar" size={58}/></div><div className="md-stat-copy"><h3>Expired Customers</h3><strong>{loading ? '…' : stats.expired.toLocaleString('en-BD')}</strong><p>Subscription Expired</p></div></article>
      <article className="md-stat md-red"><div className="md-stat-icon"><Icon name="stop" size={58}/></div><div className="md-stat-copy"><h3>Suspended Customers</h3><strong>{loading ? '…' : stats.suspended.toLocaleString('en-BD')}</strong><p>Temporarily Suspended</p></div></article>
    </section>

    <section className="md-money-grid">
      {moneyCards.map(card => <article className={`md-money-card md-money-${card.tone}`} key={card.label}><div className="md-money-icon"><Icon name={card.icon} size={48}/></div><div className="md-money-copy"><h3>{card.label}</h3><strong>{card.value}</strong><p>{card.caption}</p><small>{card.change}</small></div><div className="md-bars"><i/><i/><i/><i/></div></article>)}
    </section>

    <section className="md-network">
      <div className="md-panel-title"><div><span className="md-network-symbol"><Icon name="network" size={34}/></span><h2>Network Monitoring</h2></div><span className="md-system-status"><i/> Status not configured</span></div>
      <div className="md-network-grid">
        <article className="md-network-card"><span className="md-network-icon"><Icon name="network" size={42}/></span><div><h3>Network Status</h3><strong className="md-status-unknown">Not Connected</strong></div><svg viewBox="0 0 170 48" aria-hidden="true"><path d="M2 38 L15 31 L25 34 L37 19 L49 25 L61 12 L73 27 L86 18 L99 30 L112 9 L126 20 L140 13 L154 21 L168 6" /></svg></article>
        <article className="md-network-card"><span className="md-network-icon"><Icon name="server" size={42}/></span><div><h3>OLT Status</h3><strong className="md-status-unknown">Not Connected</strong></div><svg viewBox="0 0 170 48" aria-hidden="true"><path d="M2 38 L15 31 L25 34 L37 19 L49 25 L61 12 L73 27 L86 18 L99 30 L112 9 L126 20 L140 13 L154 21 L168 6" /></svg></article>
        <article className="md-network-card"><span className="md-network-icon"><Icon name="router" size={42}/></span><div><h3>MikroTik Status</h3><strong className="md-status-unknown">Not Connected</strong></div><svg viewBox="0 0 170 48" aria-hidden="true"><path d="M2 38 L15 31 L25 34 L37 19 L49 25 L61 12 L73 27 L86 18 L99 30 L112 9 L126 20 L140 13 L154 21 L168 6" /></svg></article>
      </div>
    </section>

    <section className="md-bottom-grid">
      <article className="md-bottom-panel">
        <div className="md-bottom-heading"><h2><Icon name="bolt" size={24}/> Recent Activities</h2><button type="button" disabled>View All →</button></div>
        {loading ? <p className="md-empty">Loading recent customer records…</p> : recent.length ? <div className="md-activity-list">{recent.map((row,index)=><div className="md-activity" key={customerIdOf(row)}><span className={`md-activity-dot md-dot-${index%5}`}><Icon name="people" size={15}/></span><span>Customer record: {customerIdOf(row)} · {String(row.full_name ?? row.name ?? row.customer_name ?? 'Customer')}</span><time>{row.created_at ? new Date(String(row.created_at)).toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'}) : '—'}</time></div>)}</div> : <p className="md-empty">No customer activity records found.</p>}
      </article>
      <article className="md-bottom-panel">
        <div className="md-bottom-heading"><h2><Icon name="calendarSmall" size={23}/> Upcoming Customer Expiry</h2><button type="button" disabled>View All →</button></div>
        <div className="md-expiry-table-wrap"><table className="md-expiry-table"><thead><tr><th>Customer ID</th><th>Package</th><th>Expiry Date</th><th>Status</th></tr></thead><tbody>{upcoming.map(({row,expiry})=><tr key={customerIdOf(row)}><td>{customerIdOf(row)}</td><td>{packageOf(row)}</td><td>{expiry.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})}</td><td><span className="md-expiry-badge">{Math.max(0,Math.ceil((expiry.getTime()-Date.now())/86400000))} Days</span></td></tr>)}</tbody></table>{!loading && upcoming.length===0 && <p className="md-empty">No upcoming expiry records available.</p>}</div>
      </article>
    </section>
    <footer className="md-footer"><span>OK NETWORK © 2025. All rights reserved.</span><em>Connecting People, Building a Better Tomorrow</em></footer>
  </div>
}
