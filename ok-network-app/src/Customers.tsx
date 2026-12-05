
import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import './Customers.css'
import type { Zone } from './zoneTypes'

type Props = {
  zones: Zone[]
  page: string
}

const steps = [
  'Basic Information',
  'Address',
  'Internet Connection',
  'Package Information',
  'Installation Information',
  'Billing Information',
  'Service History',
  'Staff Tracking',
  'Advanced Features',
]

type Package = {
  id: string
  name: string
  speed: string
  monthly_price: number
  description: string | null
  is_active: boolean
}
const parseCSV = (text: string) => {
  const rows: string[][] = []
  let row: string[] = []
  let value = ''
  let insideQuotes = false

  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    const next = text[i + 1]

    if (char === '"' && insideQuotes && next === '"') {
      value += '"'
      i++
    } else if (char === '"') {
      insideQuotes = !insideQuotes
    } else if (char === ',' && !insideQuotes) {
      row.push(value)
      value = ''
    } else if ((char === '\n' || char === '\r') && !insideQuotes) {
      if (char === '\r' && next === '\n') i++
      row.push(value)
      if (row.some((cell) => cell.trim() !== '')) {
        rows.push(row)
      }
      row = []
      value = ''
    } else {
      value += char
    }
  }

  row.push(value)
  if (row.some((cell) => cell.trim() !== '')) {
    rows.push(row)
  }

  return rows
}
function Customers({ zones, page }: Props) {

  const handleImportFile = (file: File) => {
  const reader = new FileReader()

  reader.onload = () => {
    const text = String(reader.result || '')
    const rows = parseCSV(text)

    if (rows.length < 2) {
      alert('CSV file is empty or has no customer rows.')

      return
    }

    const headers = rows[0].map((header) =>
      header.replace(/^\uFEFF/, '').trim().toLowerCase()
    )

    const requiredHeaders = [
      'name',
      'phone',
      'zone',
      'package',
    ]

    const missingHeaders = requiredHeaders.filter(
      (header) => !headers.includes(header)
    )

    if (missingHeaders.length > 0) {
      alert('Missing CSV columns: ' + missingHeaders.join(', '))
      return
    }

    const customerRows = rows.slice(1).map((row, index) => {
  const getValue = (header: string) => {
    const columnIndex = headers.indexOf(header)
    return columnIndex >= 0 ? (row[columnIndex] || '').trim() : ''
  }

  const name = getValue('name')
  const phone = getValue('phone')
  const zone = getValue('zone')
  const packageName = getValue('package')

  const errors: string[] = []

  if (!name) errors.push('Name missing')
  if (!phone) errors.push('Phone missing')
  if (!zones.some((item) => item.name === zone)) {
    errors.push('Invalid Zone')
  }
  if (!packages.some((item) => item.name === packageName)) {
    errors.push('Invalid Package')
  }

  return {
    rowNumber: index + 2,
    name,
    phone,
    zone,
    packageName,
    errors,
    valid: errors.length === 0,
  }
})

setImportPreview(customerRows)

alert(`Preview Ready: ${customerRows.length} customers`)
  }

  reader.onerror = () => {
    alert('Unable to read CSV file.')
  }

  reader.readAsText(file, 'UTF-8')
}
  const [step, setStep] = useState(0)
  const [customers, setCustomers] = useState<any[]>([])
 const [packages, setPackages] = useState<Package[]>([])
const [packagesLoading, setPackagesLoading] = useState(true)
  const [importPreview, setImportPreview] = useState<any[]>([])
  const [showForm, setShowForm] = useState(true)
const [selectedCustomer, setSelectedCustomer] = useState<any>(null)
const [editingCustomer, setEditingCustomer] = useState<any>(null)
const [searchTerm, setSearchTerm] = useState('')
const [statusFilter, setStatusFilter] = useState('All')
const [zoneFilter, setZoneFilter] = useState('All')
const [subZoneFilter, setSubZoneFilter] = useState('All')
const [blockFilter, setBlockFilter] = useState('All')
const [currentPage, setCurrentPage] = useState(1)
const customersPerPage = 25


useEffect(() => {
  setCurrentPage(1)
}, [searchTerm, statusFilter, zoneFilter, subZoneFilter, blockFilter])

useEffect(() => {
  setShowForm(page === 'Add Customer')
  setSelectedCustomer(null)
  setImportPreview([])
}, [page])
useEffect(() => {
  const loadCustomers = async () => {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      alert('Customer Load Error: ' + error.message)
      return
    }

    setCustomers(data || [])
  }

  loadCustomers()
}, [])
useEffect(() => {
  const loadPackages = async () => {
    const { data, error } = await supabase
      .from('packages')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })

    if (error) {
      alert('Package Load Error: ' + error.message)
      console.log('Active Packages:', data)
setPackages(data || [])
      return
    }

    setPackages(data || [])
    setPackagesLoading(false)
  }

  loadPackages()
}, [])
const [photoFile, setPhotoFile] = useState<File | null>(null)
const [photoPreview, setPhotoPreview] = useState('')
  const [form, setForm] = useState({
    name: '',
    phone: '',
    whatsapp: '',
    email: '',
    nid: '',
    dob: '',
    photo: '',
    address: '',
    zone: '',
    subZone: '',
    block: '',
    connectionType: 'PPPoE',
    username: '',
    password: '',
    router: '',
    packageName: '',
    customBill: '',
    installationDate: '',
    technician: '',
    billingDate: '',
    billingCycle: 'Monthly',
    paymentType: 'Prepaid',
    serviceHistory: '',
    staffNote: '',
    remoteIP: '',
    remotePort: '',
    status: 'Active',
  })
useEffect(() => {
  if (packages.length > 0 && !form.packageName) {
    setForm((prev) => ({
      ...prev,
      packageName: packages[0].name,
    }))
  }
  }, [packages, form.packageName])
  useEffect(() => {
  const loadUsernamePrefix = async () => {
    const { data: sessionData } = await supabase.auth.getSession()

    const userId = sessionData.session?.user.id

    if (!userId) return

    const { data: profile, error } = await supabase
      .from('user_profiles')
      .select('username_prefix')
      .eq('id', userId)
      .single()

    if (error) {
      console.error('Username Prefix Load Error:', error.message)
      return
    }

    if (profile?.username_prefix) {
      setForm((prev) => ({
        ...prev,
        username: prev.username || profile.username_prefix,
      }))
    }
  }

  loadUsernamePrefix()
}, [])
  const update = (key: string, value: string) => {
    setForm((old) => ({ ...old, [key]: value }))
  }

  const selectedPackage = packages.find(
    (p) => p.name === form.packageName
  )

 const bill =
  form.customBill !== ''
    ? Number(form.customBill)
    : selectedPackage?.monthly_price ?? 0
   const filteredCustomers = customers.filter((customer) => {
  const search = searchTerm.toLowerCase()

  const matchesSearch =
    (customer.customer_id || '').toLowerCase().includes(search) ||
    (customer.full_name || '').toLowerCase().includes(search) ||
    (customer.phone || '').toLowerCase().includes(search) ||
    (customer.connection_username || '').toLowerCase().includes(search)

  const matchesStatus =
  statusFilter === 'All' ||
  (customer.status || '').toLowerCase() === statusFilter.toLowerCase()

  const customerZone =
    zones.find((zone) => zone.id === customer.zone_id)?.name || ''

 const selectedZone = zones.find(
  (zone) => zone.name === customerZone
)

const customerSubZone =
  selectedZone?.subZones.find(
    (subZone) => subZone.id === customer.sub_zone_id
  )

const customerBlock =
  customerSubZone?.blocks.find(
    (block) => block.id === customer.block_id
  )

const matchesZone =
  zoneFilter === 'All' || customerZone === zoneFilter

const matchesSubZone =
  subZoneFilter === 'All' ||
  customerSubZone?.name === subZoneFilter

const matchesBlock =
  blockFilter === 'All' ||
  customerBlock?.name === blockFilter

return (
  matchesSearch &&
  matchesStatus &&
  matchesZone &&
  matchesSubZone &&
  matchesBlock
)
})
const totalPages = Math.ceil(
  filteredCustomers.length / customersPerPage
)

const startIndex = (currentPage - 1) * customersPerPage

const paginatedCustomers = filteredCustomers.slice(
  startIndex,
  startIndex + customersPerPage
)

const exportCustomers = () => {
  const headers = [
    'Customer ID',
    'Name',
    'Phone',
    'Zone',
    'Package',
    'Bill',
    'Status',
  ]

  const rows = filteredCustomers.map((customer) => [
    customer.customer_id,
    customer.full_name,
    customer.phone,
    zones.find((zone) => zone.id === customer.zone_id)?.name || '-',
    customer.package_name || '-',
    customer.billing_amount ?? 0,
    customer.status,
  ])

  const escapeCSV = (value: any) =>
    `"${String(value ?? '').replace(/"/g, '""')}"`

  const csvContent =
    '\uFEFF' +
    [headers, ...rows].map((row) => row.map(escapeCSV).join(',')).join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `OK-Network-Customers-${new Date().toISOString().slice(0, 10)}.csv`
  link.click()
  URL.revokeObjectURL(url)
}
const importCustomersToDatabase = async () => {
  const validRows = importPreview.filter((item) => item.valid)

  if (validRows.length === 0) {
    alert('No valid customers available to import.')
    return
  }

  const phones = validRows.map((item) => item.phone.trim())

  // একই CSV-তে Duplicate Phone বাদ
  const uniqueRows = validRows.filter(
    (item, index) =>
      phones.indexOf(item.phone.trim()) === index
  )

  // Database-এ আগে থেকেই থাকা Phone পরীক্ষা
  const { data: existingCustomers, error: checkError } = await supabase
    .from('customers')
    .select('phone')
    .in('phone', uniqueRows.map((item) => item.phone.trim()))

  if (checkError) {
    alert('Duplicate Check Error: ' + checkError.message)
    return
  }

  const existingPhones = new Set(
    (existingCustomers || []).map((item) => item.phone)
  )

  const newRows = uniqueRows.filter(
    (item) => !existingPhones.has(item.phone.trim())
  )

  if (newRows.length === 0) {
    alert('No new customers to import. All phone numbers already exist.')
    return
  }

  const customerValues = newRows.map((item) => {
    const selectedZone = zones.find(
      (zone) => zone.name === item.zone
    )

    const selectedPackage = packages.find(
      (pkg) => pkg.name === item.packageName
    )

    return {
      full_name: item.name.trim(),
      phone: item.phone.trim(),
      zone_id: selectedZone?.id,
      package_speed_mbps: selectedPackage
  ? parseInt(selectedPackage.speed)
  : null,
      package_price: selectedPackage?.monthly_price || 0,
      billing_amount: selectedPackage?.monthly_price || 0,
      status: 'active',
    }
  })

  const { data, error } = await supabase
    .from('customers')
    .insert(customerValues)
    .select()

  if (error) {
    alert('Customer Import Error: ' + error.message)
    return
  }

  setCustomers((old) => [...(data || []), ...old])
  setImportPreview([])

  alert(`Successfully imported ${data?.length || 0} customers!`)
}
const saveCustomer = async () => {
  if (!form.name.trim() || !form.phone.trim() || !form.zone.trim()) {
    alert('Name, Phone and Zone are required.')
    setStep(0)
    return
  }

  const selectedZone = zones.find(
    (zone) => zone.name === form.zone
  )

  const selectedSubZone = selectedZone?.subZones.find(
    (subZone) => subZone.name === form.subZone
  )

  const selectedBlock = selectedSubZone?.blocks.find(
    (block) => block.name === form.block
  )

  const selectedPackage = packages.find(
    (item) => item.name === form.packageName
  )
  let uploadedPhotoUrl =
  editingCustomer?.customer_photo_url || null

if (photoFile) {
  const fileExt = photoFile.name.split('.').pop()
  const filePath = `customers/${crypto.randomUUID()}.${fileExt}`

  const { data: uploadData, error: uploadError } =
    await supabase.storage
      .from('customer-photos')
      .upload(filePath, photoFile, {
        cacheControl: '3600',
        upsert: false,
        contentType: photoFile.type,
      })

  if (uploadError) {
    alert('Photo Upload Error: ' + uploadError.message)
    return
  }

  const { data: publicUrlData } = supabase.storage
    .from('customer-photos')
    .getPublicUrl(uploadData.path)

  uploadedPhotoUrl = publicUrlData.publicUrl
}

   const customerValues = {
    full_name: form.name.trim(),
    phone: form.phone.trim(),
    whatsapp: form.whatsapp || null,
    nid_number: form.nid || null,
    customer_photo_url: uploadedPhotoUrl,
    date_of_birth: form.dob || null,
    address: form.address || null,

    zone_id: selectedZone?.id || null,
    sub_zone_id: selectedSubZone?.id || null,
    block_id: selectedBlock?.id || null,

    connection_type: form.connectionType.toLowerCase(),
    connection_username: form.username || null,

    package_name: form.packageName,
  package_speed_mbps: selectedPackage
  ? parseInt(selectedPackage.speed)
  : null,
    package_price: selectedPackage?.monthly_price || 0,
    billing_amount: Number(bill),

    installation_date: form.installationDate || null,
    billing_cycle_date: form.billingDate || null,

    router_model: form.router || null,
    router_remote_ip: form.remoteIP || null,
    router_remote_port: form.remotePort
      ? Number(form.remotePort)
      : null,

    status: form.status.toLowerCase(),
  }

  let savedCustomer: any

  if (editingCustomer) {
    const { data, error } = await supabase
      .from('customers')
      .update(customerValues)
      .eq('id', editingCustomer.id)
      .select()
      .single()

    if (error) {
      alert('Customer Update Error: ' + error.message)
      return
    }

    savedCustomer = data
  } else {
    const { data, error } = await supabase
      .from('customers')
      .insert(customerValues)
      .select()
      .single()

    if (error) {
      alert('Customer Save Error: ' + error.message)
      return
    }

    savedCustomer = data
  }

  setCustomers((old) =>
    editingCustomer
      ? old.map((customer) =>
          customer.id === savedCustomer.id ? savedCustomer : customer
        )
      : [...old, savedCustomer]
  )

  alert(editingCustomer
    ? 'Customer updated successfully!'
    : 'Customer added successfully!'
  )

  setEditingCustomer(null)

  setForm({
    name: '', phone: '', whatsapp: '', email: '', nid: '',
    dob: '', photo: '', address: '', zone: '', subZone: '',
    block: '', connectionType: 'PPPoE', username: '',
    password: '', router: '', packageName: '10 Mbps',
    customBill: '', installationDate: '', technician: '',
    billingDate: '', billingCycle: 'Monthly',
    paymentType: 'Prepaid', serviceHistory: '',
    staffNote: '', remoteIP: '', remotePort: '', status: 'Active',
  })
setPhotoFile(null)
setPhotoPreview('')
  setStep(0)
  setShowForm(false)
}



  const field = (
    label: string,
    key: string,
    type = 'text',
    placeholder = ''
  ) => (
    <label className="customer-field">
      <span>{label}</span>
      <input
        type={type}
        value={(form as any)[key]}
        placeholder={placeholder}
        onChange={(e) => update(key, e.target.value)}
      />
    </label>
  )

  const selectField = (
    label: string,
    key: string,
    options: string[]
  ) => (
    <label className="customer-field">
      <span>{label}</span>
      <select
        value={(form as any)[key]}
        onChange={(e) => update(key, e.target.value)}
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  )

  return (
  <div className="customer-page">

    {!selectedCustomer && (
      <div className="customer-heading">
        <div>
          <div className="customer-eyebrow">
            OK NETWORK / CUSTOMER MANAGEMENT
          </div>
          <h2>{page}</h2>
          <p>Manage your internet customers and connections</p>
        </div>

        <button
          className="customer-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Customer List' : '+ Add Customer'}
        </button>
      </div>
    )}

    {showForm ? (
  <div className="customer-card">
          <div className="customer-form-title">
            <div>
              <h3>Add New Customer</h3>
              <p>Complete all required customer information</p>
            </div>
            <span className="customer-step-count">
              Step {step + 1} / 9
            </span>
          </div>

          <div className="customer-progress">
            {steps.map((item, index) => (
              <button
                key={item}
                className={index === step ? 'step active' : index < step ? 'step completed' : 'step'}
                onClick={() => setStep(index)}
                type="button"
              >
                <span>{index + 1}</span>
                <small>{item}</small>
              </button>
            ))}
          </div>

          <div className="customer-section">
            <h3>{steps[step]}</h3>

            {step === 0 && (
              <div className="customer-grid">
                <div className="customer-photo">
  <div className="photo-placeholder">
    {photoPreview ? (
      <img
        src={photoPreview}
        alt="Customer Preview"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          borderRadius: '50%',
        }}
      />
    ) : (
      '＋'
    )}
  </div>

  <label>
    Customer Photo
    <input
      type="file"
      accept="image/*"
      onChange={(e) => {
        const file = e.target.files?.[0] || null

        if (!file) return

        if (!file.type.startsWith('image/')) {
          alert('Please select an image file.')
          return
        }

        if (file.size > 5 * 1024 * 1024) {
          alert('Image size must be 5MB or less.')
          return
        }

        setPhotoFile(file)
        setPhotoPreview(URL.createObjectURL(file))
      }}
    />
  </label>
</div>
                {field('Customer Name *', 'name')}
                {field('Mobile Number *', 'phone', 'tel')}
                {field('WhatsApp Number', 'whatsapp', 'tel')}
                {field('Email Address', 'email', 'email')}
                {field('NID Number', 'nid')}
                {field('Date of Birth', 'dob', 'date')}
                {selectField('Customer Status', 'status', ['Active', 'Inactive', 'Suspended'])}
              </div>
            )}

            {step === 1 && (
              <div className="customer-grid">
                {field('Full Address *', 'address')}
                <label className="customer-field">
  <span>Zone *</span>
  <select
    value={form.zone}
    onChange={(e) => {
      update('zone', e.target.value)
      update('subZone', '')
      update('block', '')
    }}
  >
    <option value="">Select Zone</option>
    {zones.map((zone) => (
      <option key={zone.id} value={zone.name}>
        {zone.name}
      </option>
    ))}
  </select>
</label>

<label className="customer-field">
  <span>Sub-Zone</span>
  <select
    value={form.subZone}
    onChange={(e) => {
      update('subZone', e.target.value)
      update('block', '')
    }}
    disabled={!form.zone}
  >
    <option value="">Select Sub-Zone</option>
    {zones
      .find((zone) => zone.name === form.zone)
      ?.subZones.map((subZone) => (
        <option key={subZone.id} value={subZone.name}>
          {subZone.name}
        </option>
      ))}
  </select>
</label>

<label className="customer-field">
  <span>Block</span>
  <select
    value={form.block}
    onChange={(e) => update('block', e.target.value)}
    disabled={!form.subZone}
  >
    <option value="">Select Block</option>
    {zones
      .find((zone) => zone.name === form.zone)
      ?.subZones.find((subZone) => subZone.name === form.subZone)
      ?.blocks.map((block) => (
        <option key={block.id} value={block.name}>
          {block.name}
        </option>
      ))}
  </select>
</label>
              </div>
            )}

            {step === 2 && (
              <div className="customer-grid">
                {selectField('Connection Type', 'connectionType', ['PPPoE', 'Hotspot'])}
                {field('PPPoE / Hotspot Username', 'username')}
                {field('Password', 'password', 'password')}
                {field('Router Selection', 'router')}
                {field('Remote IP Address', 'remoteIP')}
                {field('Remote Port', 'remotePort')}
              </div>
            )}

           {step === 3 && (
  <div className="customer-grid">
    {packagesLoading ? (
      <p>Loading packages...</p>
    ) : packages.length === 0 ? (
      <p>No active packages available.</p>
    ) : (
      <>
        {selectField(
          'Internet Package',
          'packageName',
          packages.map((p) => p.name)
        )}

        <label className="customer-field">
          <span>Package Monthly Price</span>
          <input
            value={`৳${selectedPackage?.monthly_price ?? 0}`}
            readOnly
          />
        </label>

        {field('Custom Monthly Bill (Optional)', 'customBill', 'number')}

        <label className="customer-field">
          <span>Final Monthly Bill</span>
          <input value={`৳${bill}`} readOnly />
        </label>
      </>
    )}
  </div>
)}
            {step === 4 && (
              <div className="customer-grid">
                {field('Installation Date', 'installationDate', 'date')}
                {field('Assigned Technician', 'technician')}
                {field('Installation Address', 'address')}
              </div>
            )}

            {step === 5 && (
              <div className="customer-grid">
                {field('Billing Start Date', 'billingDate', 'date')}
                {selectField('Billing Cycle', 'billingCycle', ['Monthly', '1 Month', '3 Months', '6 Months', '12 Months'])}
                {selectField('Payment Type', 'paymentType', ['Prepaid', 'Postpaid'])}
                <label className="customer-field">
                  <span>Monthly Bill</span>
                  <input value={`৳${bill}`} readOnly />
                </label>
              </div>
            )}

            {step === 6 && (
              <div className="customer-grid">
                {field('Previous Service History', 'serviceHistory')}
              </div>
            )}

            {step === 7 && (
              <div className="customer-grid">
                {field('Assigned Staff Note', 'staffNote')}
                {field('Assigned Technician', 'technician')}
              </div>
            )}

            {step === 8 && (
              <div className="customer-grid">
                {selectField('Customer Status', 'status', ['Active', 'Inactive', 'Suspended'])}
                {field('Router Remote IP', 'remoteIP')}
                {field('Router Remote Port', 'remotePort')}
                <div className="customer-summary">
                  <h4>Customer Summary</h4>
                  <p>Name: {form.name || 'Not provided'}</p>
                  <p>Phone: {form.phone || 'Not provided'}</p>
                  <p>Zone: {form.zone || 'Not provided'}</p>
                  <p>Package: {form.packageName}</p>
                  <p>Monthly Bill: ৳{bill}</p>
                </div>
              </div>
            )}
          </div>

          <div className="customer-actions">
            <button
              className="customer-secondary"
              onClick={() => setStep((old) => Math.max(0, old - 1))}
              disabled={step === 0}
            >
              Previous
            </button>
            {step < 8 ? (
              <button
                className="customer-primary"
                onClick={() => setStep((old) => Math.min(8, old + 1))}
              >
                Next Step →
              </button>
            ) : (
              <button className="customer-primary" onClick={saveCustomer}>
                {editingCustomer ? 'Update Customer' : 'Save Customer'}
              </button>
            )}
          </div>
        </div>
      ) : !selectedCustomer ? (
        <>
          <div className="customer-card">
          <div className="customer-form-title">
          <button
  className="customer-primary"
  onClick={exportCustomers}
  disabled={filteredCustomers.length === 0}
>
  ↓ Export CSV ({filteredCustomers.length})
</button>
<input
  type="file"
  accept=".csv"
  onChange={(e) => {
    const file = e.target.files?.[0]
    if (file) {
      handleImportFile(file)
    }
  }}
/>
</div>
{importPreview.some((item) => item.valid) && (
  <button
    className="customer-primary"
    onClick={importCustomersToDatabase}
  >
    Import Valid Customers
  </button>
)}
<div className="customer-filters">
  <input
    type="text"
    placeholder="Search by ID, Name, Phone or Username"
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
  />

  <select
  value={statusFilter}
  onChange={(e) => setStatusFilter(e.target.value)}
>
  <option value="All">All Customers</option>
  <option value="active">Active</option>
  <option value="inactive">Inactive</option>
  <option value="suspended">Suspended</option>
</select>

  <select
    value={zoneFilter}
    onChange={(e) => setZoneFilter(e.target.value)}
  >
    <option value="All">All Zones</option>
    {zones.map((zone) => (
      <option key={zone.id} value={zone.name}>
        {zone.name}
      </option>
    ))}
  </select>

<select
  value={subZoneFilter}
  onChange={(e) => {
    setSubZoneFilter(e.target.value)
    setBlockFilter('All')
  }}
>
  <option value="All">All Sub-Zones</option>
  {(zoneFilter === 'All'
    ? zones
    : zones.filter((zone) => zone.name === zoneFilter)
  ).flatMap((zone) => zone.subZones).map((subZone) => (
    <option key={subZone.id} value={subZone.name}>
      {subZone.name}
    </option>
  ))}
</select>
<select
  value={blockFilter}
  onChange={(e) => setBlockFilter(e.target.value)}
>
  <option value="All">All Blocks</option>
  {(zoneFilter === 'All'
    ? zones
    : zones.filter((zone) => zone.name === zoneFilter)
  ).flatMap((zone) => zone.subZones)
    .filter((subZone) =>
      subZoneFilter === 'All' || subZone.name === subZoneFilter
    )
    .flatMap((subZone) => subZone.blocks)
    .map((block) => (
      <option key={block.id} value={block.name}>
        {block.name}
      </option>
    ))}
</select>

</div>

<div className="customer-table-wrap">
  <table>
              <thead>
                <tr>
                  <th>Customer ID</th>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Zone</th>
                  <th>Package</th>
                  <th>Bill</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>

{paginatedCustomers.map((c) => (

<tr key={c.id}>
  <td>{c.customer_id}</td>
  <td>{c.full_name}</td>
  <td>{c.phone}</td>
  <td>
    {zones.find((z) => z.id === c.zone_id)?.name || '-'}
  </td>
  <td>{c.package_name || '-'}</td>
  <td>৳{c.billing_amount ?? 0}</td>
  <td>{c.status}</td>
  <td>
    <button
      className="customer-primary"
      onClick={() => {
  setShowForm(false)
  setSelectedCustomer(c)
}}
    >
      View Profile
    </button>
  </td>
</tr>

))}

              </tbody>
            </table>

</div>

<div className="customer-pagination">
  <button
    className="customer-secondary"
    onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
    disabled={currentPage === 1}
  >
    Previous
  </button>

  <span>
    Page {currentPage} of {Math.max(1, totalPages)}
  </span>

  <button
    className="customer-primary"
    onClick={() =>
      setCurrentPage((page) => Math.min(totalPages, page + 1))
    }
    disabled={currentPage >= totalPages || totalPages === 0}
  >
    Next
    </button>
          </div>
          </div>
        </>
      ) : null}

{selectedCustomer && (
  <div className="customer-card customer-profile">

    {/* Profile Header */}
    <div className="customer-form-title profile-heading">
      <div>
        <h3>Customer Profile</h3>
        <p>Complete customer information and service details</p>
      </div>

      <div className="profile-header-actions">
        <button
          className="customer-secondary"
          onClick={() => setSelectedCustomer(null)}
        >
          ← Back to Customers
        </button>

        <button
          className="customer-primary"
          onClick={() => window.print()}
        >
          Print Profile
        </button>

        <button
          className="customer-primary"
          onClick={() => window.print()}
        >
          Export PDF
        </button>

        <button
          className="customer-primary"
          onClick={() => {
            setEditingCustomer(selectedCustomer)
            setPhotoFile(null)
            setPhotoPreview(selectedCustomer.customer_photo_url || '')


            setForm({
              name: selectedCustomer.full_name || '',
              phone: selectedCustomer.phone || '',
              whatsapp: selectedCustomer.whatsapp || '',
              email: selectedCustomer.email || '',
              nid: selectedCustomer.nid_number || '',
              dob: selectedCustomer.date_of_birth || '',
              photo: selectedCustomer.customer_photo_url || '',
              address: selectedCustomer.address || '',
              zone: zones.find(z => z.id === selectedCustomer.zone_id)?.name || '',
              subZone: zones.flatMap(z => z.subZones || []).find(s => s.id === selectedCustomer.sub_zone_id)?.name || '',
              block: zones.flatMap(z => z.subZones || []).flatMap(s => s.blocks || []).find(b => b.id === selectedCustomer.block_id)?.name || '',
              connectionType: selectedCustomer.connection_type || 'PPPoE',
              username: selectedCustomer.connection_username || '',
              password: '',
              router: selectedCustomer.router_model || '',
              packageName: selectedCustomer.package_name || '',
              customBill: '',
              installationDate: selectedCustomer.installation_date || '',
              technician: selectedCustomer.technician || '',
              billingDate: selectedCustomer.billing_cycle_date || '',
              billingCycle: 'Monthly',
              paymentType: 'Prepaid',
              serviceHistory: '',
              staffNote: '',
              remoteIP: selectedCustomer.router_remote_ip || '',
              remotePort: selectedCustomer.router_remote_port?.toString() || '',
              status: selectedCustomer.status || 'Active',
            })
            setStep(0)
            setShowForm(true)
            setSelectedCustomer(null)
          }}
        >
          Edit Profile
        </button>
      </div>
    </div>

    {/* Summary Cards */}
    <div className="profile-summary-grid">

      <div className="profile-summary-card">
        <span>Customer ID</span>
        <strong>{selectedCustomer.customer_id || '-'}</strong>
      </div>

      <div className="profile-summary-card">
        <span>Connection Status</span>
        <strong>{selectedCustomer.status || 'Unknown'}</strong>
      </div>

      <div className="profile-summary-card">
        <span>Join Date</span>
        <strong>
          {selectedCustomer.created_at
            ? new Date(selectedCustomer.created_at).toLocaleDateString()
            : '-'}
        </strong>
      </div>

      <div className="profile-summary-card">
        <span>Last Login</span>
        <strong>
          {selectedCustomer.last_login_at
            ? new Date(selectedCustomer.last_login_at).toLocaleString()
            : '-'}
        </strong>
      </div>

      <div className="profile-summary-card">
        <span>Total Paid</span>
        <strong>
          {selectedCustomer.total_paid != null
            ? `৳${selectedCustomer.total_paid}`
            : '-'}
        </strong>
      </div>

    </div>

    {/* Main Information */}
    <div className="profile-main-grid">


      {/* Personal Information */}
      <div className="customer-section profile-info-card">
        <div className="profile-card-heading">
          <h3>Personal Information</h3>
          <span>01</span>
        </div>

        <div className="customer-grid">
          <p><strong>Full Name</strong>{selectedCustomer.full_name || '-'}</p>
          <p><strong>Customer ID</strong>{selectedCustomer.customer_id || '-'}</p>
          <p><strong>Phone Number</strong>{selectedCustomer.phone || '-'}</p>
          <p><strong>WhatsApp</strong>{selectedCustomer.whatsapp || '-'}</p>
          <p><strong>Email Address</strong>{selectedCustomer.email || '-'}</p>
          <p><strong>NID Number</strong>{selectedCustomer.nid_number || '-'}</p>
          <p><strong>Date of Birth</strong>{selectedCustomer.date_of_birth || '-'}</p>
        </div>

        <details className="profile-details">
          <summary>View Details</summary>

          <div className="customer-grid">
            <div className="customer-photo-display">
              <strong>Customer Photo</strong>

              {selectedCustomer.customer_photo_url ? (
                <img
                  src={selectedCustomer.customer_photo_url}
                  alt="Customer"
                  style={{
                    width: '100px',
                    height: '100px',
                    objectFit: 'cover',
                    borderRadius: '50%',
                    marginTop: '10px',
                  }}
                />
              ) : (
                <p>Not available</p>
              )}
            </div>

            <p>
              <strong>Account Status</strong>
              {selectedCustomer.status || '-'}
            </p>
          </div>
        </details>
      </div>

      {/* Billing Information */}


      {/* Billing Information */}
      <div className="customer-section profile-info-card">
        <div className="profile-card-heading">
          <h3>Billing Information</h3>
          <span>02</span>
        </div>

        <div className="customer-grid">
          <p><strong>Package Name</strong>{selectedCustomer.package_name || '-'}</p>
          <p><strong>Package Speed</strong>{selectedCustomer.package_speed_mbps ? `${selectedCustomer.package_speed_mbps} Mbps` : '-'}</p>
          <p><strong>Package Price</strong>৳{selectedCustomer.package_price ?? 0}</p>
          <p><strong>Monthly Bill</strong>৳{selectedCustomer.billing_amount ?? 0}</p>
          <p><strong>Billing Date</strong>{selectedCustomer.billing_cycle_date || '-'}</p>
          <p><strong>Payment Type</strong>Prepaid</p>
        </div>

        <details className="profile-details">
          <summary>View Bills</summary>
          <p className="profile-empty-message">
            Billing history will appear here when connected to the payment records.
          </p>
        </details>
      </div>

      {/* Internet Connection */}
      <div className="customer-section profile-info-card">
        <div className="profile-card-heading">
          <h3>Internet Connection Information</h3>
          <span>03</span>
        </div>

        <div className="customer-grid">
          <p><strong>Connection Type</strong>{selectedCustomer.connection_type || '-'}</p>
          <p><strong>Username</strong>{selectedCustomer.connection_username || '-'}</p>
          <p><strong>Router Model</strong>{selectedCustomer.router_model || '-'}</p>
          <p><strong>Remote IP</strong>{selectedCustomer.router_remote_ip || '-'}</p>
          <p><strong>Remote Port</strong>{selectedCustomer.router_remote_port || '-'}</p>
        </div>

        <details className="profile-details">
          <summary>View Details</summary>
          <p className="profile-empty-message">
            Router connection details are shown above. Secure remote access must be configured before router access is enabled.
          </p>
        </details>
      </div>

      {/* Installation Information */}
      <div className="customer-section profile-info-card">
        <div className="profile-card-heading">
          <h3>Installation Zone & Technician Information</h3>
          <span>04</span>
        </div>

        <div className="customer-grid">
          <p><strong>Installation Date</strong>{selectedCustomer.installation_date || '-'}</p>
          <p><strong>Technician</strong>{selectedCustomer.technician || '-'}</p>
          <p><strong>Zone</strong>{zones.find(z => z.id === selectedCustomer.zone_id)?.name || '-'}</p>
          <p><strong>Sub-Zone</strong>{zones.flatMap(z => z.subZones || []).find(s => s.id === selectedCustomer.sub_zone_id)?.name || '-'}</p>
          <p><strong>Block</strong>{zones.flatMap(z => z.subZones || []).flatMap(s => s.blocks || []).find(b => b.id === selectedCustomer.block_id)?.name || '-'}</p>
        </div>

        <details className="profile-details">
          <summary>View Details</summary>
          <p className="profile-empty-message">
            Additional installation records can be connected here.
          </p>
        </details>
      </div>

    </div>

    {/* Bottom Cards */}
    <div className="profile-bottom-grid">

      <div className="customer-section profile-info-card">
        <div className="profile-card-heading">
          <h3>Address Information</h3>
        </div>

        <div className="customer-grid">
          <p><strong>Full Address</strong>{selectedCustomer.address || '-'}</p>
          <p><strong>Zone</strong>{zones.find(z => z.id === selectedCustomer.zone_id)?.name || '-'}</p>
          <p><strong>Sub-Zone</strong>{zones.flatMap(z => z.subZones || []).find(s => s.id === selectedCustomer.sub_zone_id)?.name || '-'}</p>
          <p><strong>Block</strong>{zones.flatMap(z => z.subZones || []).flatMap(s => s.blocks || []).find(b => b.id === selectedCustomer.block_id)?.name || '-'}</p>
        </div>

        {selectedCustomer.address && (
          <button
            className="customer-secondary"
            onClick={() => window.open(
              `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedCustomer.address)}`,
              '_blank'
            )}
          >
            View on Map
          </button>
        )}
      </div>

      <div className="customer-section profile-info-card">
        <div className="profile-card-heading">
          <h3>Router Remote Management</h3>
        </div>

        <div className="customer-grid">
          <p><strong>Router Model</strong>{selectedCustomer.router_model || '-'}</p>
          <p><strong>Remote IP</strong>{selectedCustomer.router_remote_ip || '-'}</p>
          <p><strong>Remote Port</strong>{selectedCustomer.router_remote_port || '-'}</p>
        </div>

        <p className="profile-empty-message">
          Secure Remote Gateway configuration is required to open the router safely.
        </p>
      </div>

      <div className="customer-section profile-info-card">
        <div className="profile-card-heading">
          <h3>Activity Log</h3>
        </div>

        <p className="profile-empty-message">
          Customer activity records are not connected yet.
        </p>

        <details className="profile-details">
          <summary>View All</summary>
          <p className="profile-empty-message">
            Activity history will appear here after connecting the activity log records.
          </p>
        </details>
            </div>
      </div>
    </div>
  )}
  </div>
  )
}

export default Customers