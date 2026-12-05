import { useState } from 'react'
import './CashWallet.css'

type Period = '7 Days' | '30 Days' | '3 Months' | '1 Year'

function CashWallet() {
  const [period, setPeriod] = useState<Period>('30 Days')
  const [userType, setUserType] = useState<'Manager' | 'Technician'>('Manager')

  return (
    <main className="cash-ref-page">
      <header className="cash-ref-heading">
        <div className="cash-ref-title">
          <span className="cash-ref-title-icon">▣</span>
          <div>
            <h1>Cash Analysis &amp; Wallet Management</h1>
            <p>Monitor cash flow, transfer balance and manage wallet transactions</p>
          </div>
        </div>
        <button className="cash-ref-date" type="button">▦ <span>Last 30 Days</span>⌄</button>
      </header>

      <section className="cash-ref-summary" aria-label="Cash summary">
        <article className="cash-ref-stat stat-in">
          <span className="cash-ref-stat-icon">▣</span>
          <div><label>Total Cash In</label><strong>—</strong><small>From Payments</small></div>
        </article>
        <article className="cash-ref-stat stat-out">
          <span className="cash-ref-stat-icon">⇥</span>
          <div><label>Total Cash Out</label><strong>—</strong><small>To Staff Wallet</small></div>
        </article>
        <article className="cash-ref-stat stat-balance">
          <span className="cash-ref-stat-icon">▥</span>
          <div><label>Current Balance</label><strong>—</strong><small>Available Cash</small></div>
        </article>
        <article className="cash-ref-stat stat-users">
          <span className="cash-ref-stat-icon">♟</span>
          <div><label>Total Wallet Users</label><strong>—</strong><small>Managers &amp; Technicians</small></div>
        </article>
      </section>

      <section className="cash-ref-middle">
        <article className="cash-ref-panel cash-ref-chart-panel">
          <div className="cash-ref-panel-head">
            <h2><span className="cash-ref-heading-icon">▥</span>Cash Flow Overview</h2>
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
          <div className="cash-ref-panel-head"><h2><span className="cash-ref-heading-icon money">＄</span>Manual Cash Entry</h2></div>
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
              <button className="cash-ref-add-button" type="submit">⊕ &nbsp; Add Cash</button>
            </form>
            <aside className="cash-ref-note">
              <strong><span>i</span>Note:</strong>
              <p>This amount will be added to the selected user's wallet balance.</p>
              <div className="cash-ref-wallet-art" aria-hidden="true"><span>▰</span><b>＋</b><i>● ●</i></div>
            </aside>
          </div>
        </article>
      </section>

      <section className="cash-ref-bottom">
        <article className="cash-ref-panel cash-ref-transfer">
          <div className="cash-ref-panel-head"><h2><span className="cash-ref-heading-icon">⇄</span>Wallet Transfer</h2></div>
          <form className="cash-ref-transfer-form" onSubmit={event => event.preventDefault()}>
            <label><span>From User <b>*</b></span><select defaultValue="Super Admin"><option>Super Admin</option></select></label>
            <label><span>To User <b>*</b></span><select defaultValue=""><option value="" disabled>Select recipient</option></select></label>
            <label><span>Amount (৳) <b>*</b></span><input type="number" min="0" placeholder="Enter amount" /></label>
            <label><span>Remarks</span><input type="text" placeholder="Enter remarks" /></label>
            <button type="submit">➤ &nbsp; Transfer Now</button>
          </form>
        </article>

        <article className="cash-ref-panel cash-ref-transactions">
          <div className="cash-ref-panel-head"><h2><span className="cash-ref-heading-icon">▤</span>Recent Transactions</h2><button type="button" className="cash-ref-view-all">View All →</button></div>
          <div className="cash-ref-table-wrap">
            <table className="cash-ref-table">
              <thead><tr><th>#</th><th>Date &amp; Time</th><th>Type</th><th>User</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody><tr><td colSpan={6}>No transactions available yet</td></tr></tbody>
            </table>
          </div>
        </article>

        <article className="cash-ref-panel cash-ref-wallets">
          <div className="cash-ref-panel-head"><h2><span className="cash-ref-heading-icon">♙</span>Wallet Balance (All Users)</h2></div>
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
