import VPSConfiguration from './VPSConfiguration'
import MikroTikGateway from './MikroTikGateway'
import CustomerConnection from './CustomerConnection'
import ResetPassword from './ResetPassword'
import { useState, useEffect } from 'react'
import Login from './Login'
import { supabase } from './supabase'
import './App.css'
import Settings from './Settings'
import ZoneManagement from './ZoneManagement'
import Customers from './Customers'
import PackageManagement from './pages/PackageManagement'
import CashWallet from './CashWallet'
import type { Zone } from './zoneTypes'
const customerSubmenu = [
  { name: 'Add Customer', icon: '＋' },
  { name: 'Customer List', icon: '☷' },
  { name: 'Customer Import', icon: '↑' },
  { name: 'Customer Export', icon: '↓' },
  { name: 'Customer History', icon: '◷' },
]
const packageSubmenu = [
  { name: 'Package Management', icon: '▤' },
]
const cashWalletSubmenu = [
  { name: 'Cash Analysis', icon: '▦' },
  { name: 'Wallet Transfer', icon: '⇄' },
  { name: 'Manual Payment', icon: '＋' },
  { name: 'Transaction History', icon: '◷' },
]
const menu = [
  { name: 'Dashboard', icon: '▦' },
  { name: 'Networking', icon: '⌘' },
  { name: 'OLT Management', icon: '◉' },
  { name: 'MikroTik Management', icon: '⌁' },
  { name: 'VPS Configuration', icon: '▣' },
  { name: 'Customers', icon: '♙' },
  { name: 'Customer Connection', icon: '⌁' },
  { name: 'Billing & Payments', icon: '৳' },
  { name: 'Packages & Plans', icon: '▤' },
  { name: 'Resellers', icon: '♧' },
  { name: 'Accounts & Finance', icon: '▥' },
  { name: 'Cash & Wallet', icon: '◈' },
  { name: 'Zone Management', icon: '⌖' },
  { name: 'Staff & Permissions', icon: '♟' },
  { name: 'Support & Complaints', icon: '◌' },
  { name: 'Reports & Analytics', icon: '▧' },
  { name: 'SMS & WhatsApp', icon: '✉' },
  { name: 'System Settings', icon: '⚙' },
]

const stats = [
  { label: 'Total Customers', value: '1,248', change: '+12.5%', icon: '♙', color: 'blue' },
  { label: 'Active Customers', value: '1,086', change: '+8.2%', icon: '●', color: 'green' },
  { label: 'Total Revenue', value: '৳ 8,45,600', change: '+15.8%', icon: '৳', color: 'purple' },
  { label: 'Pending Bills', value: '৳ 1,24,500', change: 'Pending', icon: '◷', color: 'orange' },
]

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const revenue = [42, 65, 50, 78, 57, 88, 68, 95, 72, 84, 62, 100]
function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [isRecovery, setIsRecovery] = useState(false)
  const [active, setActive] = useState('Dashboard')
  const [customerMenuOpen, setCustomerMenuOpen] = useState(false)
  const [packageMenuOpen, setPackageMenuOpen] = useState(false)
  const [cashWalletMenuOpen, setCashWalletMenuOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [zones, setZones] = useState<Zone[]>([])

  useEffect(() => {
    let mounted = true

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (!mounted) return

      if (event === 'PASSWORD_RECOVERY') {
        setIsRecovery(true)
      }

      if (event === 'SIGNED_OUT') {
        setIsAuthenticated(false)
        setIsRecovery(false)
      }
    })

    async function checkSession() {
      const { data } = await supabase.auth.getSession()

      if (!mounted) return

      if (!data.session) {
        setIsAuthenticated(false)
        setCheckingAuth(false)
        return
      }

      const { data: profile, error } = await supabase
        .from('user_profiles')
        .select('role, is_active')
        .eq('id', data.session.user.id)
        .single()

      if (!mounted) return

      if (
        error ||
        !profile ||
        profile.role !== 'super_admin' ||
        !profile.is_active
      ) {
        await supabase.auth.signOut()
        if (mounted) setIsAuthenticated(false)
      } else {
        setIsAuthenticated(true)
      }

      if (mounted) setCheckingAuth(false)
    }

    checkSession()

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!isAuthenticated) return

    let mounted = true

    async function loadZones() {
      const [zoneResult, subZoneResult, blockResult] =
        await Promise.all([
          supabase.from('zones').select('*'),
          supabase.from('sub_zones').select('*'),
          supabase.from('blocks').select('*'),
        ])

      if (
        zoneResult.error ||
        subZoneResult.error ||
        blockResult.error
      ) {
        console.error(
          'Zone loading error:',
          zoneResult.error ||
          subZoneResult.error ||
          blockResult.error
        )
        return
      }

      const loadedZones: Zone[] = (zoneResult.data || []).map((zone) => ({
        id: zone.id,
       name: zone.name,
       code: zone.code,
        subZones: (subZoneResult.data || [])
          .filter((sub) => sub.zone_id === zone.id)
          .map((sub) => ({
            id: sub.id,
            name: sub.name,
            blocks: (blockResult.data || [])
              .filter((block) => block.sub_zone_id === sub.id)
              .map((block) => ({
                id: block.id,
                name: block.name,
              })),
          })),
      }))

      if (mounted) setZones(loadedZones)
    }

    loadZones()

    return () => {
      mounted = false
    }
  }, [isAuthenticated])
if (isRecovery) {
  return <ResetPassword />
}
if (checkingAuth) {
  return <div style={{ padding: 40 }}>Checking Login...</div>
}

if (!isAuthenticated) {
  return <Login onLogin={() => setIsAuthenticated(true)} />
}
return (
    <div className="app">
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-logo">OK</div>
          <div>
            <h2>OK NETWORK</h2>
      <span>ISP MANAGEMENT</span>
          </div>
        </div>

        <div className="menu-label">MAIN MENU</div>

        <nav>
  {menu.map((item) => (
    <div key={item.name}>
      <button
        className={`nav-item ${
          item.name === 'Customers'
            ? customerSubmenu.some((sub) => sub.name === active)
              ? 'active'
              : ''
            : item.name === 'Cash & Wallet'
            ? cashWalletSubmenu.some((sub) => sub.name === active) ? 'active' : ''
            : active === item.name
              ? 'active'
              : ''
        }`}
        onClick={() => {
          if (item.name === 'Customers') {
  setCustomerMenuOpen(!customerMenuOpen)
} else if (item.name === 'Packages & Plans') {
  setPackageMenuOpen(!packageMenuOpen)
} else if (item.name === 'Cash & Wallet') {
  setCashWalletMenuOpen(!cashWalletMenuOpen)
} else {
  setActive(item.name)
  setMobileOpen(false)
}
        }}
      >
        <span className="nav-icon">{item.icon}</span>
        <span>{item.name === 'Customers' ? 'Customer Management' : item.name}</span>

        {item.name === 'Customers' && (
          <span style={{ marginLeft: 'auto' }}>
            {customerMenuOpen ? '⌄' : '›'}
          </span>
        )}
        {item.name === 'Packages & Plans' && (
  <span style={{ marginLeft: 'auto' }}>
    {packageMenuOpen ? '⌄' : '›'}
  </span>
)}
        {item.name === 'Cash & Wallet' && (
          <span style={{ marginLeft: 'auto' }}>
            {cashWalletMenuOpen ? '⌄' : '›'}
          </span>
        )}

        {item.name === 'Support & Complaints' && (
          <small className="notification">5</small>
        )}
      </button>

      {item.name === 'Customers' && customerMenuOpen && (
        <div style={{ paddingLeft: '18px' }}>
          {customerSubmenu.map((sub) => (
            <button
              key={sub.name}
              className={`nav-item ${
                active === sub.name ? 'active' : ''
              }`}
              onClick={() => {
                setActive(sub.name)
                setMobileOpen(false)
              }}
            >
              <span className="nav-icon">{sub.icon}</span>
              <span>{sub.name}</span>
            </button>
          ))}
        </div>
          )}

      {item.name === 'Cash & Wallet' && cashWalletMenuOpen && (
        <div style={{ paddingLeft: '18px' }}>
          {cashWalletSubmenu.map((sub) => (
            <button key={sub.name} className={`nav-item ${active === sub.name ? 'active' : ''}`}
              onClick={() => { setActive(sub.name); setMobileOpen(false) }}>
              <span className="nav-icon">{sub.icon}</span><span>{sub.name}</span>
            </button>
          ))}
        </div>
      )}

      {item.name === 'Packages & Plans' && packageMenuOpen && (
        <div style={{ paddingLeft: '18px' }}>
          {packageSubmenu.map((sub) => (
            <button
              key={sub.name}
              className={`nav-item ${
                active === sub.name ? 'active' : ''
              }`}
              onClick={() => {
                setActive(sub.name)
                setMobileOpen(false)
              }}
            >
              <span className="nav-icon">{sub.icon}</span>
              <span>{sub.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  ))}
  </nav>
        <div className="sidebar-bottom">
          <div className="online-dot"></div>
          System Online
          <span>v1.0.0</span>
        </div>
      </aside>

      {mobileOpen && (
        <div className="overlay" onClick={() => setMobileOpen(false)} />
      )}

      <main className="main">

<header className="topbar">
  <div className="header-left">
    <button
      className="menu-toggle"
      onClick={() => setMobileOpen(!mobileOpen)}
      aria-label="Toggle menu"
    >
      ☰
    </button>

    <div className="global-search">
      <span>⌕</span>
      <input
        type="search"
        placeholder="Search by Customer ID, Name or Phone..."
      />
    </div>
  </div>

  <div className="header-right">
    <button
      className="header-button notification-btn"
      aria-label="Notifications"
    >
      ♧
      <span className="notification-count">3</span>
    </button>

    <div className="profile">
      <div className="avatar">SA</div>
      <div className="profile-info">
        <strong>Super Admin</strong>
        <span>Super Administrator</span>
      </div>
    </div>
  </div>
</header>



<div className="content">
  {active === 'Dashboard' && (
    <div className="welcome">
      <div>
        <h1>Welcome to OK Network 👋</h1>
        <p>Here is what's happening with your network today.</p>
      </div>
      <div className="date-box">◷ &nbsp; Admin Dashboard</div>
    </div>
  )}

  {[
    'Add Customer',
    'Customer List',
    'Customer Import',
    'Customer Export',
    'Customer History',
  ].includes(active) ? (

  <Customers zones={zones} page={active} />
) : cashWalletSubmenu.some((sub) => sub.name === active) ? (
  <CashWallet key={active} initialPage={active as 'Cash Analysis' | 'Wallet Transfer' | 'Manual Payment' | 'Transaction History'} />
) : active === 'Package Management' ? (
  <PackageManagement />
) : active === 'Customer Connection' ? (
  <CustomerConnection />
) : active === 'MikroTik Management' ? (
  <MikroTikGateway />
  ) : active === 'VPS Configuration' ? (
  <VPSConfiguration />
) : active === 'Zone Management' ? (
  <ZoneManagement zones={zones} setZones={setZones} />


) : active === 'System Settings' ? (
  <Settings />
) : active === 'Dashboard' ? (
            <>
              <div className="section-heading">
                <h2>Overview</h2>
                <span>All Zones &nbsp;⌄</span>
              </div>

              <div className="stats-grid">
                {stats.map((stat) => (
                  <div className="stat-card" key={stat.label}>
                    <div className="stat-top">
                      <span>{stat.label}</span>
                      <div className={`stat-icon ${stat.color}`}>
                        {stat.icon}
                      </div>
                    </div>
                    <h2>{stat.value}</h2>
                    <div className="stat-bottom">
                      <span className={stat.color}>{stat.change}</span>
                      <span> vs last month</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="dashboard-grid">
                <section className="panel revenue-panel">
                  <div className="panel-header">
                    <div>
                      <h2>Revenue Overview</h2>
                      <p>Monthly collection summary</p>
                    </div>
                    <button className="filter-button">This Year ⌄</button>
                  </div>

                  <div className="revenue-total">৳ 8,45,600</div>
                  <div className="revenue-change">↑ 15.8% from last year</div>

                  <div className="chart">
                    {revenue.map((height, index) => (
                      <div className="bar-column" key={months[index]}>
                        <div
                          className="bar"
                          style={{ height: `${height}%` }}
                        />
                        <span>{months[index]}</span>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="panel">
                  <div className="panel-header">
                    <div>
                      <h2>Network Status</h2>
                      <p>Infrastructure overview</p>
                    </div>
                    <span className="live-status">● Live</span>
                  </div>

                  <div className="network-item">
                    <span>MikroTik Routers</span>
                    <strong>Not Connected</strong>
                  </div>
                  <div className="network-item">
                    <span>OLT Devices</span>
                    <strong>Not Connected</strong>
                  </div>
                  <div className="network-item">
                    <span>Active Connections</span>
                    <strong>1,086</strong>
                  </div>
                  <div className="network-item">
                    <span>Offline Customers</span>
                    <strong>162</strong>
                  </div>
                </section>
              </div>

              <section className="panel transactions">
                <div className="panel-header">
                  <div>
                    <h2>Recent Transactions</h2>
                    <p>Latest customer payment activity</p>
                  </div>
                  <button className="filter-button">View All →</button>
                </div>

                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Customer ID</th>
                        <th>Package</th>
                        <th>Amount</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Sample Customer 01</td>
                        <td>OK001</td>
                        <td>20 Mbps</td>
                        <td>৳ 700</td>
                        <td><span className="paid">Paid</span></td>
                      </tr>
                      <tr>
                        <td>Sample Customer 02</td>
                        <td>OK002</td>
                        <td>30 Mbps</td>
                        <td>৳ 900</td>
                        <td><span className="pending">Pending</span></td>
                      </tr>
                      <tr>
                        <td>Sample Customer 03</td>
                        <td>OK003</td>
                        <td>50 Mbps</td>
                        <td>৳ 1200</td>
                        <td><span className="paid">Paid</span></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="demo-note">
                  Illustrative sample data — not connected to a live database.
                </p>
              </section>
            </>
          ) : (
            <section className="panel module-page">
              <div className="module-icon">▦</div>
              <h2>{active}</h2>
              <p>
                This module is included in the OK Network workspace.
                Its database and operational functions will be implemented
                in the next development phases.
              </p>
              <button
                className="primary-button"
                onClick={() => setActive('Dashboard')}
              >
                Back to Dashboard
              </button>
            </section>
          )}

          <footer>
            © 2026 OK Network ISP Management System
            <span>Secure Admin Workspace</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App