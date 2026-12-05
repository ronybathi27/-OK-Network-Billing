import { useState } from 'react'
import './CashWallet.css'

type Period = '7 Days' | '30 Days' | '3 Months' | '1 Year'

type CashIconName =
  | 'grid' | 'banknote' | 'arrow-right' | 'wallet' | 'users'
  | 'calendar' | 'chart' | 'dollar' | 'info' | 'wallet-plus'
  | 'cash-in' | 'cash-out' | 'balance' | 'flow-bars' | 'money-bag' | 'wallet-title' | 'wallet-users'
  | 'transfer' | 'receipt' | 'user' | 'plus' | 'send'

const solidCashIcons = new Set<CashIconName>(['cash-in', 'cash-out', 'balance', 'users', 'flow-bars', 'money-bag', 'wallet-title', 'wallet-users'])

const cashIconPaths: Record<CashIconName, string> = {
  grid: 'M4 7.5A2.5 2.5 0 0 1 6.5 5H20v14H6.5A2.5 2.5 0 0 1 4 16.5z M4 9h16 M15.5 13h.01',
  'cash-in': 'M19.73 11.76 18.13 13.65 18.13 14.59 18.67 15.53 19.73 16.47 23.47 16.47 23.47 11.76Z M19.73 12.71 20.8 12.71 21.87 13.65 21.87 14.59 20.8 15.53 20.27 15.53 18.67 14.12 18.67 13.65Z M20.27 3.29 19.2 2.82 17.6 2.82 17.07 3.29 14.93 3.29 14.4 3.76 11.73 3.76 11.2 4.24 7.47 4.24 6.93 4.71 5.33 4.71 3.73 5.65 3.2 6.59 3.2 19.29 3.73 19.76 3.73 20.71 4.8 21.18 23.47 21.18 23.47 18.35 19.73 18.35 18.67 17.88 16.53 16 16.53 12.24 19.2 9.88 23.47 9.88 23.47 7.06 8 7.06 7.47 6.59 7.47 6.12 8.53 5.18 11.73 5.18 12.27 4.71 15.47 4.71 16 4.24 18.67 4.24 20.8 5.65 21.33 4.71Z',
  'cash-out': 'M23.52 15.4 23.52 12.68 23.04 11.77 21.6 11.77 21.6 12.23 20.16 13.58 17.28 13.58 17.76 14.49 20.64 14.49 22.08 15.85 22.08 16.3 22.56 16.3Z M18.24 3.17 16.32 3.17 15.84 3.62 12.96 3.62 12.48 4.08 10.08 4.08 9.6 4.53 7.2 4.53 6.72 4.98 4.32 4.98 3.36 5.89 3.36 9.51 2.88 9.96 3.36 10.42 3.36 19.92 4.32 20.83 21.12 20.83 22.08 19.92 22.08 18.11 16.8 18.11 16.32 17.66 13.44 17.66 12 14.94 11.04 14.04 12.48 12.23 12.48 11.77 13.44 10.87 15.36 10.87 16.32 9.96 22.08 9.96 22.56 9.51 22.56 8.6 21.6 7.25 20.64 7.25 20.16 6.79 19.2 6.79 18.72 7.25 15.84 7.25 15.36 6.79 14.4 7.25 7.68 7.25 6.72 6.34 7.68 5.43 11.04 5.43 11.52 4.98 14.4 4.98 14.88 4.53 17.76 4.53 19.2 5.89 19.68 5.89 19.68 4.98Z',
  balance: 'M4.8 17.66H9.6V22.19H4.8Z M11.78 14.49H16.58V22.19H11.78Z M19.2 10.87H23.56V22.19H19.2Z M23.56 3.17H18.76V3.62L20.07 4.98 15.27 9.96 13.96 9.96 12.22 8.15 11.35 7.7 8.29 10.87 7.85 10.87 5.67 13.13 5.24 13.13 4.8 14.04 5.67 14.94 6.11 14.94 11.35 9.96 12.65 10.42 13.96 11.77 15.27 11.77 19.2 7.7 19.64 7.7 20.95 6.34 21.38 6.34 22.69 7.7 23.13 7.25 23.13 4.98 23.56 4.53Z',
  'flow-bars': 'M2 15H6V22H2Z M9 9H13V22H9Z M16 2H20V22H16Z',
  'money-bag': 'M8 4 10 2H14L16 4 19 7 18 10 20 20 17 23H7L4 20 6 10 5 7Z M10 2H14 M12 8V18 M15 10.5C15 9 13.8 8 12 8S9 9 9 10.5 10.2 12.5 12 12.5 15 13.5 15 15 13.8 17 12 17S9 16 9 15',
  'wallet-title': 'M3 7 6 4H20Q22 4 22 6V20Q22 22 20 22H5Q2 22 2 19V8Q2 7 3 7Z M3 8H21 M15 13H22V18H15Q12 18 12 15.5Q12 13 15 13Z M17 15.5H18',
  'wallet-users': 'M8 4 10 2H14L16 4 19 7 18 10 20 20 17 23H7L4 20 6 10 5 7Z M10 2H14 M12 8V18 M15 10.5C15 9 13.8 8 12 8S9 9 9 10.5 10.2 12.5 12 12.5 15 13.5 15 15 13.8 17 12 17S9 16 9 15',
  banknote: 'M4 7a2 2 0 0 1 2-2h14v14H6a2 2 0 0 1-2-2z M4 9h16 M12 12V3 M9 6l3-3 3 3',
  'arrow-right': 'M4 7a2 2 0 0 1 2-2h14v14H6a2 2 0 0 1-2-2z M4 9h16 M12 15h9 M18 12l3 3-3 3',
  wallet: 'M4 7a2 2 0 0 1 2-2h14v14H6a2 2 0 0 1-2-2z M4 9h16 M12 16V12 M9 15l3-3 3 3',
  users: 'M12 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z M4.75 12a2.75 2.75 0 1 0 0-5.5 2.75 2.75 0 0 0 0 5.5Z M19.25 12a2.75 2.75 0 1 0 0-5.5 2.75 2.75 0 0 0 0 5.5Z M4.5 21v-1.5a7.5 7.5 0 0 1 15 0V21Z M0.75 20v-1.25a4 4 0 0 1 5.9-3.5 8.8 8.8 0 0 0-1.9 5.75Z M23.25 20h-4a8.8 8.8 0 0 0-1.9-5.75 4 4 0 0 1 5.9 3.5Z',
  calendar: 'M8 2v4 M16 2v4 M3 9h18 M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2z',
  chart: 'M3 18l6-6 4 3 7-9 M14 6h6v6',
  dollar: 'M12 2v2 M12 20v2 M19 7a3 3 0 0 0-3-3H8a3 3 0 0 0 0 6h8a3 3 0 0 1 0 6H7a3 3 0 0 1-3-3 M12 7v10',
  info: 'M12 16v-4 M12 8h.01 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z',
  'wallet-plus': 'M4 6.5A2.5 2.5 0 0 1 6.5 4H20v16H6a3 3 0 0 1-3-3V7a.5.5 0 0 1 1-.5z M3 8h17 M16 13h.01 M18 10v6 M15 13h6',
  transfer: 'M17 3l4 4-4 4 M3 7h18 M7 21l-4-4 4-4 M21 17H3',
  receipt: 'M4 3h16v18l-3-2-3 2-2-2-3 2-2-2-3 2z M8 8h8 M8 12h8 M8 16h5',
  user: 'M4 7a2 2 0 0 1 2-2h14v14H6a2 2 0 0 1-2-2z M4 9h16 M15 13h.01 M8 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  plus: 'M12 5v14 M5 12h14',
  send: 'M22 2 11 13 M22 2 15 22l-4-9-9-4z',
}

function CashIcon({ name, size = 18 }: { name: CashIconName; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24"
      fill={solidCashIcons.has(name) ? 'currentColor' : 'none'}
      stroke={solidCashIcons.has(name) ? 'none' : 'currentColor'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={cashIconPaths[name]} fillRule="evenodd" />
    </svg>
  )
}

type CashWalletPage = 'Cash Analysis' | 'Wallet Transfer' | 'Manual Payment' | 'Transaction History'

function CashWallet(_props: { initialPage: CashWalletPage }) {
  const [period, setPeriod] = useState<Period>('30 Days')
  const [userType, setUserType] = useState<'Manager' | 'Technician'>('Manager')

  return (
    <main className="cash-ref-page">
      <header className="cash-ref-heading">
        <div className="cash-ref-title">
          <span className="cash-ref-title-icon"><CashIcon name="wallet-title" size={38} /></span>
          <div>
            <h1>Cash Analysis &amp; Wallet Management</h1>
            <p>Monitor cash flow, transfer balance and manage wallet transactions</p>
          </div>
        </div>
        <button className="cash-ref-date" type="button"><CashIcon name="calendar" size={15} /> <span>Last 30 Days</span><span aria-hidden="true">⌄</span></button>
      </header>

      <section className="cash-ref-summary" aria-label="Cash summary">
        <article className="cash-ref-stat stat-in">
          <span className="cash-ref-stat-icon"><CashIcon name="cash-in" size={29} /></span>
          <div><label>Total Cash In</label><strong>—</strong><small>From Payments</small></div>
        </article>
        <article className="cash-ref-stat stat-out">
          <span className="cash-ref-stat-icon"><CashIcon name="cash-out" size={29} /></span>
          <div><label>Total Cash Out</label><strong>—</strong><small>To Staff Wallet</small></div>
        </article>
        <article className="cash-ref-stat stat-balance">
          <span className="cash-ref-stat-icon"><CashIcon name="balance" size={29} /></span>
          <div><label>Current Balance</label><strong>—</strong><small>Available Cash</small></div>
        </article>
        <article className="cash-ref-stat stat-users">
          <span className="cash-ref-stat-icon"><CashIcon name="users" size={29} /></span>
          <div><label>Total Wallet Users</label><strong>—</strong><small>Managers &amp; Technicians</small></div>
        </article>
      </section>

      <section className="cash-ref-middle">
        <article className="cash-ref-panel cash-ref-chart-panel">
          <div className="cash-ref-panel-head">
            <h2><span className="cash-ref-heading-icon"><CashIcon name="flow-bars" size={21} /></span>Cash Flow Overview</h2>
            <div className="cash-ref-periods">
              {(['7 Days', '30 Days', '3 Months', '1 Year'] as Period[]).map(item => (
                <button type="button" key={item} className={period === item ? 'active' : ''} onClick={() => setPeriod(item)}>{item}</button>
              ))}
            </div>
          </div>
          <div className="cash-ref-legend"><span><i className="legend-in" />Cash In</span><span><i className="legend-out" />Cash Out</span></div>
          <div className="cash-ref-empty-chart">
            <div className="cash-ref-y-axis"><span>—</span><span>—</span><span>—</span><span>—</span><span>—</span></div>
            <div className="cash-ref-chart-grid">
              <div className="cash-ref-grid-lines"><i/><i/><i/><i/><i/></div>
              <div className="cash-ref-no-data">No cash-flow records available for this period</div>
              <div className="cash-ref-x-axis"><span>—</span><span>—</span><span>—</span><span>—</span><span>—</span></div>
            </div>
          </div>
        </article>

        <article className="cash-ref-panel cash-ref-manual">
          <div className="cash-ref-panel-head"><h2><span className="cash-ref-heading-icon money"><CashIcon name="money-bag" size={24} /></span>Manual Cash Entry</h2></div>
          <div className="cash-ref-manual-body">
            <form className="cash-ref-form" onSubmit={event => event.preventDefault()}>
              <label>Amount (৳) <b>*</b><input type="number" min="0" placeholder="Enter amount" /></label>
              <label>Description<input type="text" placeholder="Enter description" /></label>
              <fieldset>
                <legend>Select User Type <b>*</b></legend>
                <div className="cash-ref-radio-row">
                  <label><input type="radio" checked={userType === 'Manager'} onChange={() => setUserType('Manager')} />Manager</label>
                  <label><input type="radio" checked={userType === 'Technician'} onChange={() => setUserType('Technician')} />Technician</label>
                </div>
              </fieldset>
              <label>Select User <b>*</b><select defaultValue=""><option value="" disabled>Select {userType}</option></select></label>
              <button className="cash-ref-add-button" type="submit"><CashIcon name="plus" size={15} /> Add Cash</button>
            </form>
            <aside className="cash-ref-note">
              <strong><span><CashIcon name="info" size={16} /></span>Note:</strong>
              <p>This amount will be added to the selected user's wallet balance.</p>
              <div className="cash-ref-wallet-art" aria-hidden="true"><span><CashIcon name="wallet" size={36} /></span><b><CashIcon name="plus" size={22} /></b><i>● ●</i></div>
            </aside>
          </div>
        </article>
      </section>

      <section className="cash-ref-bottom">
        <article className="cash-ref-panel cash-ref-transfer">
          <div className="cash-ref-panel-head"><h2><span className="cash-ref-heading-icon"><CashIcon name="transfer" size={22} /></span>Wallet Transfer</h2></div>
          <form className="cash-ref-transfer-form" onSubmit={event => event.preventDefault()}>
            <label><span>From User <b>*</b></span><select defaultValue="Super Admin"><option>Super Admin</option></select></label>
            <label><span>To User <b>*</b></span><select defaultValue=""><option value="" disabled>Select recipient</option></select></label>
            <label><span>Amount (৳) <b>*</b></span><input type="number" min="0" placeholder="Enter amount" /></label>
            <label><span>Remarks</span><input type="text" placeholder="Enter remarks" /></label>
            <button type="submit"><CashIcon name="send" size={15} /> Transfer Now</button>
          </form>
        </article>

        <article className="cash-ref-panel cash-ref-transactions">
          <div className="cash-ref-panel-head"><h2><span className="cash-ref-heading-icon"><CashIcon name="receipt" size={21} /></span>Recent Transactions</h2><button type="button" className="cash-ref-view-all">View All →</button></div>
          <div className="cash-ref-table-wrap">
            <table className="cash-ref-table">
              <thead><tr><th>#</th><th>Date &amp; Time</th><th>Type</th><th>User</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody><tr><td colSpan={6}>No transactions available yet</td></tr></tbody>
            </table>
          </div>
        </article>

        <article className="cash-ref-panel cash-ref-wallets">
          <div className="cash-ref-panel-head"><h2><span className="cash-ref-heading-icon"><CashIcon name="wallet-users" size={20} /></span>Wallet Balance (All Users)</h2></div>
          <div className="cash-ref-wallet-summary">
            <div className="cash-ref-donut"><div><strong>—</strong><small>Total Balance</small></div></div>
            <div className="cash-ref-wallet-key">
              <p><i className="manager-dot"/> <span>Managers</span><b>—</b></p>
              <p><i className="technician-dot"/> <span>Technicians</span><b>—</b></p>
              <p><i className="other-dot"/> <span>Others</span><b>—</b></p>
            </div>
          </div>
        </article>
      </section>
    </main>
  )
}

export default CashWallet
