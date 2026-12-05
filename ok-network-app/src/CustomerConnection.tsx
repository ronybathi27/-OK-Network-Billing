
import { useEffect, useState } from 'react'
import { supabase } from './supabase'

function CustomerConnection() {
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadConnections = async () => {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        alert('Connection Load Error: ' + error.message)
      } else {
        setCustomers(data || [])
      }

      setLoading(false)
    }

    loadConnections()
  }, [])


  const updateConnectionStatus = async (
    customerId: string,
    newStatus: string
  ) => {
    const { error } = await supabase
      .from('customers')
      .update({ connection_status: newStatus })
      .eq('id', customerId)

    if (error) {
      alert('Status Update Error: ' + error.message)
      return
    }

    setCustomers((old) =>
      old.map((customer) =>
        customer.id === customerId
          ? { ...customer, connection_status: newStatus }
          : customer
      )
    )

    alert('Connection status updated successfully!')
  }

  if (loading) {
    return <p>Loading customer connections...</p>
  }


  return (
    <div className="customer-connections">
      <h2>Customer Connection</h2>
      <p>Manage PPPoE and Hotspot customer connections.</p>

      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Customer ID</th>
              <th>Customer Name</th>
              <th>Connection Type</th>
              <th>Username</th>
              <th>Package</th>
              <th>Remote Management</th>
              <th>Connection Status</th>
            </tr>
          </thead>

          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id}>
                <td>{customer.customer_id}</td>
                <td>{customer.full_name}</td>
                <td>{customer.connection_type?.toUpperCase() || '-'}</td>
                <td>{customer.connection_username || '-'}</td>
                <td>{customer.package_name || '-'}</td>
                <td>{customer.router_model || '-'}</td>
                <td>

{customer.router_remote_enabled ? (
  <span className="paid">Enabled</span>
) : (
  <span className="pending">Disabled</span>
)}
<br />
{customer.router_remote_ip || '-'}
{customer.router_remote_port
  ? `:${customer.router_remote_port}`
  : ''}
<br />
<button
  type="button"
  onClick={async () => {
    const newValue = !customer.router_remote_enabled

    const { error } = await supabase
      .from('customers')
      .update({ router_remote_enabled: newValue })
      .eq('id', customer.id)

    if (error) {
      alert('Remote Management Error: ' + error.message)
      return
    }

    setCustomers((old) =>
      old.map((item) =>
        item.id === customer.id
          ? { ...item, router_remote_enabled: newValue }
          : item
      )
    )

    alert('Remote Management updated successfully!')
  }}
>
  {customer.router_remote_enabled ? 'Disable' : 'Enable'}
</button>

</td>
               <td>
  <select
    value={customer.connection_status || 'pending'}
    onChange={(e) =>
      updateConnectionStatus(customer.id, e.target.value)
    }
  >
    <option value="pending">Pending</option>
    <option value="active">Active</option>
    <option value="inactive">Inactive</option>
    <option value="suspended">Suspended</option>
  </select>
</td>
              </tr>
            ))}

            {customers.length === 0 && (
              <tr>
                <td colSpan={7}>No customer connections found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default CustomerConnection
