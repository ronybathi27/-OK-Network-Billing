
function MikroTikGateway() {
  return (
    <div className="customer-connections">
      <h2>MikroTik Secure Gateway</h2>
      <p>Manage secure VPN connections for MikroTik routers.</p>

      <div className="panel">
        <h3>Gateway Status</h3>
        <p><strong>Status:</strong> Not Configured</p>
        <p><strong>VPN Protocol:</strong> L2TP / IPsec</p>
        <p><strong>RouterOS Support:</strong> v6 and v7</p>
        <p><strong>Server Address:</strong> Not Available</p>
      </div>

      <div className="panel">
        <h3>Gateway Configuration</h3>
        <p>VPS hosting is required before configuring a live VPN connection.</p>
        <p>VPN Username: Not Configured</p>
        <p>IPsec Secret: Not Configured</p>
        <p>VPN Password: Not Configured</p>
      </div>

      <div className="panel">
        <h3>Security Information</h3>
        <p>• L2TP must use IPsec encryption.</p>
        <p>• Router credentials must be stored securely on the server.</p>
        <p>• VPN connection will be tested after VPS setup.</p>
      </div>
    </div>
  )
}

export default MikroTikGateway
