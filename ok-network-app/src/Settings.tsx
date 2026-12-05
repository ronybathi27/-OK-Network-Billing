import { useState } from 'react'

const sections = [
  'General',
  'SMS Settings',
  'Email Settings',
  'Payment Gateway',
  'Backup & Restore',
  'API Settings',
  'Theme Settings',
  'Notifications',
  'Audit Logs',
]

function Settings() {
  const [selected, setSelected] = useState('General')

  return (
    <div className="settings-layout">
      <div className="settings-heading">
        <div>
          <h2>System Settings</h2>
          <p>Manage your OK Network system configuration</p>
        </div>
      </div>

      <div className="settings-container">
        <aside className="settings-menu">
          <h3>SETTINGS MENU</h3>
          {sections.map((section) => (
            <button
              key={section}
              className={`settings-menu-item ${selected === section ? 'selected' : ''}`}
              onClick={() => setSelected(section)}
            >
              {section === 'General' && '⚙'}
              {section === 'SMS Settings' && '✉'}
              {section === 'Email Settings' && '＠'}
              {section === 'Payment Gateway' && '৳'}
              {section === 'Backup & Restore' && '▣'}
              {section === 'API Settings' && '⌘'}
              {section === 'Theme Settings' && '◐'}
              {section === 'Notifications' && '♧'}
              {section === 'Audit Logs' && '▤'}
              <span>{section}</span>
            </button>
          ))}
        </aside>

        <section className="settings-content">
          <div className="settings-content-heading">
            <h2>{selected}</h2>
            <p>Configure {selected.toLowerCase()} for your system.</p>
          </div>

          {selected === 'General' && (
            <div className="settings-card">
              <h3>General Configuration</h3>
              <p>Basic information and default system preferences.</p>
              <div className="settings-info-row">
                <span>System Name</span>
                <strong>OK Network</strong>
              </div>
              <div className="settings-info-row">
                <span>Currency</span>
                <strong>BDT (৳)</strong>
              </div>
              <div className="settings-info-row">
                <span>Default Router</span>
                <strong>To be configured</strong>
              </div>
            </div>
          )}

          {selected === 'Theme Settings' && (
            <div className="settings-card">
              <h3>Appearance & Themes</h3>
              <p>Choose the visual appearance of your admin workspace.</p>

              <div className="theme-preview">
                <div className="theme-preview-sidebar">
                  <span>OK</span>
                </div>
                <div className="theme-preview-main">
                  <div className="theme-preview-header"></div>
                  <div className="theme-preview-block"></div>
                  <div className="theme-preview-block short"></div>
                </div>
              </div>

              <div className="settings-info-row">
                <span>Current Theme</span>
                <strong>Blue & White</strong>
              </div>
              <div className="settings-info-row">
                <span>Theme Status</span>
                <strong className="theme-active">Currently Active</strong>
              </div>

              <div className="theme-coming">
                <strong>More themes coming soon</strong>
                <p>
                  Your additional theme designs will be added here when you
                  provide them. You will be able to preview and select them.
                </p>
              </div>
            </div>
          )}

          {selected !== 'General' && selected !== 'Theme Settings' && (
            <div className="settings-card settings-placeholder">
              <div className="settings-placeholder-icon">⚙</div>
              <h3>{selected}</h3>
              <p>
                This settings section is ready for development.
                Its configuration and save functions will be added
                in the next implementation phase.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default Settings