
import { useEffect, useState } from 'react'
import { supabase } from './supabase'

function VPSConfiguration() {
  const [config, setConfig] = useState({
    provider_name: '',
    server_address: '',
    public_ip: '',
    vpn_server_ip: '',
    vpn_username: '',
  })

  const [loading, setLoading] = useState(true)
  const [vpnPassword, setVpnPassword] = useState('')
  const [ipsecSecret, setIpsecSecret] = useState('')
  const [savingSecrets, setSavingSecrets] = useState(false)

  useEffect(() => {
    const loadConfig = async () => {
      const { data, error } = await supabase
        .from('vps_configurations')
        .select('*')
        .limit(1)
        .maybeSingle()

      if (error) {
        alert('VPS Load Error: ' + error.message)
      } else if (data) {
        setConfig({
          provider_name: data.provider_name || '',
          server_address: data.server_address || '',
          public_ip: data.public_ip || '',
          vpn_server_ip: data.vpn_server_ip || '',
          vpn_username: data.vpn_username || '',
        })
      }

      setLoading(false)
    }

    loadConfig()
  }, [])

  const saveVPSSecrets = async () => {
    if (!vpnPassword.trim() || !ipsecSecret.trim()) {
      alert('VPN Password এবং IPsec Secret দুটিই দিতে হবে।')
      return
    }

    setSavingSecrets(true)

    try {
      const { data, error } = await supabase.functions.invoke(
        'vps-save-secrets',
        {
          body: {
            vpn_password: vpnPassword,
            ipsec_secret: ipsecSecret,
          },
        }
      )

      if (error || !data?.success) {
        alert(
          'Secret Save Error: ' +
          (data?.error || error?.message || 'Unknown error')
        )
        return
      }

      const { data: existing, error: loadError } = await supabase
        .from('vps_configurations')
        .select('id')
        .limit(1)
        .maybeSingle()

      if (loadError || !existing) {
        alert('Vault saved, but VPS configuration row was not found.')
        return
      }

      const { error: updateError } = await supabase
        .from('vps_configurations')
        .update({
          vpn_secret_id: data.vpn_secret_id,
          ipsec_secret_id: data.ipsec_secret_id,
        })
        .eq('id', existing.id)

      if (updateError) {
        alert('Secret ID Update Error: ' + updateError.message)
        return
      }

      setVpnPassword('')
      setIpsecSecret('')
      alert('Secrets saved securely!')
    } finally {
      setSavingSecrets(false)
    }
  }

  const testVPSConnection = async () => {
    const { data, error } = await supabase.functions.invoke(
      'vps-connection-test',
      {
        body: {},
      }
    )

    if (error) {
      alert('VPS Test Error: ' + error.message)
      return
    }

    if (data?.status === 'not_configured') {
      alert(data.message)
      return
    }

    alert(JSON.stringify(data))
  }

  const saveConfig = async () => {
    const { data: existing, error: loadError } = await supabase
      .from('vps_configurations')
      .select('id')
      .limit(1)
      .maybeSingle()

    if (loadError) {
      alert('VPS Check Error: ' + loadError.message)
      return
    }

    const payload = {
      ...config,
      updated_at: new Date().toISOString(),
    }

    const result = existing
      ? await supabase
          .from('vps_configurations')
          .update(payload)
          .eq('id', existing.id)
      : await supabase
          .from('vps_configurations')
          .insert(payload)

    if (result.error) {
      alert('VPS Save Error: ' + result.error.message)
      return
    }

    alert('VPS Configuration saved successfully!')
  }

  return (
    <div className="customer-connections">
      <h2>VPS Configuration</h2>
      <p>
        Configure the secure VPS server for MikroTik
        L2TP / IPsec Gateway.
      </p>

      <div className="panel">
        <h3>VPS Server Information</h3>

        <label>VPS Provider</label>
        <input
          type="text"
          placeholder="Enter VPS provider name"
          value={config.provider_name}
          onChange={(e) =>
            setConfig({ ...config, provider_name: e.target.value })
          }
        />

        <label>Server Address / Domain</label>
        <input
          type="text"
          placeholder="example.com"
          value={config.server_address}
          onChange={(e) =>
            setConfig({ ...config, server_address: e.target.value })
          }
        />

        <label>Public Server IP</label>
        <input
          type="text"
          placeholder="Enter VPS public IP"
          value={config.public_ip}
          onChange={(e) =>
            setConfig({ ...config, public_ip: e.target.value })
          }
        />

        <label>VPN Server IP</label>
        <input
          type="text"
          placeholder="Enter VPN server IP"
          value={config.vpn_server_ip}
          onChange={(e) =>
            setConfig({ ...config, vpn_server_ip: e.target.value })
          }
        />
      </div>

      <div className="panel">
        <h3>L2TP / IPsec Configuration</h3>

        <label>VPN Username</label>
        <input
          type="text"
          placeholder="Enter VPN username"
          value={config.vpn_username}
          onChange={(e) =>
            setConfig({ ...config, vpn_username: e.target.value })
          }
        />

        <label>VPN Password</label>
        <input
          type="password"
          placeholder="Enter VPN password"
          autoComplete="new-password"
          value={vpnPassword}
          onChange={(e) => setVpnPassword(e.target.value)}
        />

        <label>IPsec Secret</label>
        <input
          type="password"
          placeholder="Enter IPsec secret"
          autoComplete="new-password"
          value={ipsecSecret}
          onChange={(e) => setIpsecSecret(e.target.value)}
        />

        <button
          type="button"
          onClick={saveVPSSecrets}
          disabled={savingSecrets}
        >
          {savingSecrets ? 'Saving...' : 'Save VPN Secrets Securely'}
        </button>

        <p>Protocol: L2TP / IPsec</p>
        <p>RouterOS Support: v6 and v7</p>
      </div>

      <div className="panel">
        <h3>VPS Connection Test</h3>
        <p>Test the connection after VPS server setup.</p>

        <button
          type="button"
          onClick={testVPSConnection}
        >
          Test VPS Connection
        </button>
      </div>

      <div className="panel">
        <h3>Connection Status</h3>
        <p>
          <strong>Status:</strong> Not Configured
        </p>
        <p>VPS connection has not been tested yet.</p>
      </div>

      <div className="panel">
        <button
          type="button"
          onClick={saveConfig}
          disabled={loading}
        >
          Save Configuration
        </button>
      </div>

      <div className="panel">
        <h3>Security Information</h3>
        <p>• L2TP must use IPsec encryption.</p>
        <p>• Credentials must be stored securely on the server.</p>
        <p>
          • Live VPN testing requires VPS server integration.
        </p>
      </div>
    </div>
  )
}

export default VPSConfiguration
