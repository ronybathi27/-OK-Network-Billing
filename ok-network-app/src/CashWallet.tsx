import { useState } from 'react'
import './CashWallet.css'

type Page = 'Cash Analysis' | 'Wallet Transfer' | 'Manual Payment' | 'Transaction History'

const summary = [
  { label: 'Total Cash In', value: '৳ 2,45,800', change: '+12.8%', icon: '↙', tone: 'cyan' },
  { label: 'Total Cash Out', value: '৳ 86,400', change: '+4.2%', icon: '↗', tone: 'violet' },
  { label: 'Current Balance', value: '৳ 1,59,400', change: 'Available', icon: '৳', tone: 'green' },
  { label: 'Wallet Users', value: '24', change: '18 Managers · 6 Technicians', icon: '♙', tone: 'orange' },
]

const transactions = [
  { id: 'TXN-1024', name: 'Rahim Uddin', role: 'Manager · Gulshan', type: 'Wallet Credit', amount: '+ ৳ 10,000', status: 'Completed', tone: 'green' },
  { id: 'TXN-1023', name: 'Karim Ahmed', role: 'Technician · Banani', type: 'Cash Collection', amount: '+ ৳ 4,500', status: 'Completed', tone: 'green' },
  { id: 'TXN-1022', name: 'Nusrat Jahan', role: 'Manager · Uttara', type: 'Wallet Debit', amount: '− ৳ 2,000', status: 'Pending', tone: 'orange' },
  { id: 'TXN-1021', name: 'Super Admin', role: 'Main Account', type: 'Wallet Transfer', amount: '− ৳ 5,000', status: 'Completed', tone: 'green' },
]

function CashWallet({ initialPage = 'Cash Analysis' }: { initialPage?: Page }) {
  const [page, setPage] = useState<Page>(initialPage)
  const [period, setPeriod] = useState('This Month')
  const [entryType, setEntryType] = useState<'Cash In' | 'Cash Out'>('Cash In')

  return (
    <div className="cw-page">
      <div className="cw-heading">
        <div>
          <div className="cw-breadcrumb">Finance <span>/</span> Cash &amp; Wallet <span>/</span> <b>{page}</b></div>
          <h1>Cash &amp; Wallet</h1>
          <p>Manage company cash, staff wallets and fund movements</p>
        </div>
        <div className="cw-heading-actions">
          <span className="cw-live"><i /> System overview</span>
          <select value={period} onChange={e => setPeriod(e.target.value)} aria-label="Date range">
            <option>This Month</option><option>Last Month</option><option>This Year</option>
          </select>
        </div>
      </div>

      <div className="cw-tabs">
        {(['Cash Analysis', 'Wallet Transfer', 'Manual Payment', 'Transaction History'] as Page[]).map(item => (
          <button key={item} className={page === item ? 'selected' : ''} onClick={() => setPage(item)}>
            {item === 'Cash Analysis' ? '▦' : item === 'Wallet Transfer' ? '⇄' : item === 'Manual Payment' ? '＋' : '◷'} {item}
          </button>
        ))}
      </div>

      {page === 'Cash Analysis' ? <>
        <div className="cw-summary-grid">
          {summary.map(card => <article className={`cw-summary-card ${card.tone}`} key={card.label}>
            <div className="cw-card-top"><span>{card.label}</span><b>{card.icon}</b></div>
            <strong>{card.value}</strong>
            <small>{card.change}</small>
            <div className="cw-card-glow" />
          </article>)}
        </div>

        <div className="cw-main-grid">
          <section className="cw-panel cw-chart-panel">
            <div className="cw-panel-heading"><div><h2>Cash Flow Overview</h2><p>Monthly cash-in and cash-out movement</p></div><span className="cw-chart-legend"><i className="in" /> Cash In <i className="out" /> Cash Out</span></div>
            <div className="cw-chart-total"><strong>৳ 2,45,800</strong><span>↑ 12.8% <small>vs previous period</small></span></div>
            <div className="cw-chart">
              <div className="cw-y-labels"><span>৳ 30k</span><span>৳ 20k</span><span>৳ 10k</span><span>৳ 0</span></div>
              <svg viewBox="0 0 700 220" role="img" aria-label="Illustrative cash flow chart">
                <defs><linearGradient id="cwInFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#16b9ff" stopOpacity=".28"/><stop offset="100%" stopColor="#16b9ff" stopOpacity="0"/></linearGradient><linearGradient id="cwOutFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#22d69a" stopOpacity=".2"/><stop offset="100%" stopColor="#22d69a" stopOpacity="0"/></linearGradient></defs>
                {[25,75,125,175].map(y => <line key={y} x1="0" y1={y} x2="700" y2={y} stroke="#243d5d" strokeDasharray="4 6" />)}
                <path d="M0 135 C45 120 55 90 105 100 S165 145 210 105 S270 75 315 92 S370 55 420 72 S475 105 525 58 S600 75 650 34 L700 48 L700 200 L0 200Z" fill="url(#cwInFill)" />
                <path d="M0 160 C50 150 65 165 105 145 S170 160 210 140 S275 155 315 132 S370 145 420 120 S480 145 525 115 S600 130 650 100 L700 110" fill="none" stroke="#22d69a" strokeWidth="3" strokeLinecap="round"/>
                <path d="M0 135 C45 120 55 90 105 100 S165 145 210 105 S270 75 315 92 S370 55 420 72 S475 105 525 58 S600 75 650 34 L700 48" fill="none" stroke="#16b9ff" strokeWidth="3.5" strokeLinecap="round"/>
              </svg>
              <div className="cw-x-labels"><span>01</span><span>05</span><span>10</span><span>15</span><span>20</span><span>25</span><span>30</span></div>
            </div>
          </section>

          <section className="cw-panel cw-entry-panel">
            <div className="cw-panel-heading"><div><h2>Manual Cash Entry</h2><p>Record a cash movement</p></div><span className="cw-panel-icon">＋</span></div>
            <div className="cw-entry-toggle"><button className={entryType === 'Cash In' ? 'active' : ''} onClick={() => setEntryType('Cash In')}>＋ Cash In</button><button className={entryType === 'Cash Out' ? 'active out' : ''} onClick={() => setEntryType('Cash Out')}>− Cash Out</button></div>
            <label>Amount (৳)<input type="number" placeholder="Enter amount" /></label>
            <label>Description<input type="text" placeholder="Enter transaction details" /></label>
            <label>Account Selection<select defaultValue=""><option value="" disabled>Select account</option><option>Manager</option><option>Technician</option></select></label>
            <label>Account Name<select defaultValue=""><option value="" disabled>Select user</option><option>Rahim Uddin — Gulshan</option><option>Karim Ahmed — Banani</option></select></label>
            <button className="cw-primary" type="button">{entryType === 'Cash In' ? '＋ Add Cash' : '− Record Cash Out'}</button>
            <small className="cw-demo-note">Preview only — this form does not save transactions yet.</small>
          </section>
        </div>

        <div className="cw-bottom-grid">
          <section className="cw-panel">
            <div className="cw-panel-heading"><div><h2>Recent Transactions</h2><p>Latest wallet and cash activity</p></div><button className="cw-text-button" onClick={() => setPage('Transaction History')}>View All →</button></div>
            <div className="cw-table-wrap"><table className="cw-table"><thead><tr><th>Transaction ID</th><th>Account</th><th>Type</th><th>Amount</th><th>Status</th></tr></thead><tbody>{transactions.map(t => <tr key={t.id}><td>{t.id}</td><td><b>{t.name}</b><small>{t.role}</small></td><td>{t.type}</td><td className={t.amount.startsWith('+') ? 'positive' : 'negative'}>{t.amount}</td><td><span className={`cw-status ${t.tone}`}>{t.status}</span></td></tr>)}</tbody></table></div>
            <small className="cw-demo-note">Illustrative sample records — not live financial data.</small>
          </section>
          <section className="cw-panel cw-wallet-panel">
            <div className="cw-panel-heading"><div><h2>All Wallet Balances</h2><p>Balance distribution by account type</p></div></div>
            <div className="cw-wallet-content"><div className="cw-donut"><div><strong>৳ 1.59L</strong><small>Total balance</small></div></div><div className="cw-wallet-legend"><p><i className="manager" /> Managers <b>৳ 1,05,000</b></p><p><i className="technician" /> Technicians <b>৳ 48,400</b></p><p><i className="other" /> Others <b>৳ 6,000</b></p></div></div>
          </section>
        </div>
      </> : <section className="cw-panel cw-placeholder"><div className="cw-panel-icon">⇄</div><h2>{page}</h2><p>This page will be designed in its own step. The current Cash Analysis screen is the approved first-stage UI preview.</p></section>}
      <div className="cw-footnote">OK NETWORK · CASH &amp; WALLET <span>Illustrative UI preview · Not connected to live transactions</span></div>
    </div>
  )
}

export default CashWallet
