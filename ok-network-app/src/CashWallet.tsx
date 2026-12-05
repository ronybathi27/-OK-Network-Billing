import { useState } from 'react'
import './CashWallet.css'

type Period = '7 Days' | '30 Days' | '3 Months' | '1 Year'

type CashIconName =
  | 'grid' | 'banknote' | 'arrow-right' | 'wallet' | 'users'
  | 'calendar' | 'chart' | 'dollar' | 'info' | 'wallet-plus'
  | 'transfer' | 'receipt' | 'user' | 'plus' | 'send'

const cashIconPaths: Record<CashIconName, string> = {
  grid: 'M4 7.5A2.5 2.5 0 0 1 6.5 5H20v14H6.5A2.5 2.5 0 0 1 4 16.5z M4 9h16 M15.5 13h.01',
  banknote: 'M3 6h18v12H3z M7 10h.01 M17 14h.01 M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  'arrow-right': 'M3 8h15a3 3 0 0 1 3 3v6H6a3 3 0 0 1-3-3z M17 8V5H6a3 3 0 0 0-3 3 M16 13h.01 M14 11l-3 3',
  wallet: 'M4 6.5A2.5 2.5 0 0 1 6.5 4H20v16H6a3 3 0 0 1-3-3V7a.5.5 0 0 1 1-.5z M3 8h17 M16 13h.01',
  users: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M20 8v6 M17 11h6',
  calendar: 'M8 2v4 M16 2v4 M3 9h18 M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2z',
  chart: 'M3 21V12h4v9z M10 21V7h4v14z M17 21V3h4v18z',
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
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={cashIconPaths[name]} />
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
          <span className="cash-ref-title-icon"><CashIcon name="wallet" size={38} /></span>
          <div>
            <h1>Cash Analysis &amp; Wallet Management</h1>
            <p>Monitor cash flow, transfer balance and manage wallet transactions</p>
          </div>
        </div>
        <button className="cash-ref-date" type="button"><CashIcon name="calendar" size={15} /> <span>Last 30 Days</span><span aria-hidden="true">⌄</span></button>
      </header>

      <section className="cash-ref-summary" aria-label="Cash summary">
        <article className="cash-ref-stat stat-in">
          <span className="cash-ref-stat-icon"><CashIcon name="banknote" size={29} /></span>
          <div><label>Total Cash In</label><strong>—</strong><small>From Payments</small></div>
        </article>
        <article className="cash-ref-stat stat-out">
          <span className="cash-ref-stat-icon"><CashIcon name="arrow-right" size={29} /></span>
          <div><label>Total Cash Out</label><strong>—</strong><small>To Staff Wallet</small></div>
        </article>
        <article className="cash-ref-stat stat-balance">
          <span className="cash-ref-stat-icon"><CashIcon name="wallet" size={29} /></span>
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
            <h2><span className="cash-ref-heading-icon"><CashIcon name="chart" size={21} /></span>Cash Flow Overview</h2>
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
          <div className="cash-ref-panel-head"><h2><span className="cash-ref-heading-icon money"><CashIcon name="dollar" size={24} /></span>Manual Cash Entry</h2></div>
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
          <div className="cash-ref-panel-head"><h2><span className="cash-ref-heading-icon"><CashIcon name="user" size={20} /></span>Wallet Balance (All Users)</h2></div>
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
