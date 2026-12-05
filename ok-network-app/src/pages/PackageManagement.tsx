
import { useEffect, useState } from 'react'
import { supabase } from '../supabase'

type Package = {
  id: string
  name: string
  speed: string
  monthly_price: number
  description: string | null
  is_active: boolean
}

export default function PackageManagement() {
  const [packages, setPackages] = useState<Package[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [message, setMessage] = useState('')

  const [form, setForm] = useState({
    name: '',
    speed: '',
    monthly_price: '',
    description: '',
  })

  const loadPackages = async () => {
    setLoading(true)

    const { data, error } = await supabase
      .from('packages')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      setMessage(error.message)
    } else {
      setPackages(data || [])
    }

    setLoading(false)
  }

  useEffect(() => {
    loadPackages()
  }, [])

  const resetForm = () => {
    setForm({
      name: '',
      speed: '',
      monthly_price: '',
      description: '',
    })
    setEditingId(null)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage('')

    if (!form.name.trim() || !form.speed.trim() || form.monthly_price === '') {
      setMessage('Please fill in all required fields.')
      return
    }

    const price = Number(form.monthly_price)

    if (!Number.isFinite(price) || price < 0) {
      setMessage('Enter a valid package price.')
      return
    }

    setSaving(true)

    const packageData = {
      name: form.name.trim(),
      speed: form.speed.trim(),
      monthly_price: price,
      description: form.description.trim() || null,
    }

    const result = editingId
      ? await supabase
          .from('packages')
          .update(packageData)
          .eq('id', editingId)
      : await supabase
          .from('packages')
          .insert(packageData)

    if (result.error) {
      setMessage(result.error.message)
    } else {
      setMessage(editingId ? 'Package updated successfully.' : 'Package added successfully.')
      resetForm()
      await loadPackages()
    }

    setSaving(false)
  }

  const handleEdit = (pkg: Package) => {
    setEditingId(pkg.id)
    setForm({
      name: pkg.name,
      speed: pkg.speed,
      monthly_price: String(pkg.monthly_price),
      description: pkg.description || '',
    })
    setMessage('')
  }

  const handleToggle = async (pkg: Package) => {
    const { error } = await supabase
      .from('packages')
      .update({ is_active: !pkg.is_active })
      .eq('id', pkg.id)

    if (error) {
      setMessage(error.message)
    } else {
      await loadPackages()
    }
  }

  const handleDelete = async (pkg: Package) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${pkg.name}?`
    )

    if (!confirmed) return

    const { error } = await supabase
      .from('packages')
      .delete()
      .eq('id', pkg.id)

    if (error) {
      setMessage(error.message)
    } else {
      setMessage('Package deleted successfully.')
      await loadPackages()
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Package Management</h1>
        <p className="text-gray-500">
          Create and manage internet packages and monthly prices.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border rounded-xl p-5 space-y-4"
      >
        <h2 className="text-lg font-semibold">
          {editingId ? 'Edit Package' : 'Add New Package'}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Package Name *
            </label>
            <input
              className="w-full border rounded-lg p-3"
              placeholder="Example: Home Basic"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Internet Speed *
            </label>
            <input
              className="w-full border rounded-lg p-3"
              placeholder="Example: 10 Mbps"
              value={form.speed}
              onChange={(e) =>
                setForm({ ...form, speed: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Monthly Price (৳) *
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              className="w-full border rounded-lg p-3"
              placeholder="500"
              value={form.monthly_price}
              onChange={(e) =>
                setForm({ ...form, monthly_price: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Description
            </label>
            <input
              className="w-full border rounded-lg p-3"
              placeholder="Package details"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="bg-blue-600 text-white px-5 py-3 rounded-lg disabled:opacity-50"
          >
            {saving ? 'Saving...' : editingId ? 'Update Package' : 'Add Package'}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="border px-5 py-3 rounded-lg"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {message && (
        <div className="border rounded-lg p-3 text-sm">
          {message}
        </div>
      )}

      <div className="bg-white border rounded-xl p-5">
        <h2 className="text-lg font-semibold mb-4">Package List</h2>

        {loading ? (
          <p>Loading packages...</p>
        ) : packages.length === 0 ? (
          <p className="text-gray-500">No packages created yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b text-sm text-gray-500">
                  <th className="p-3">Package</th>
                  <th className="p-3">Speed</th>
                  <th className="p-3">Monthly Price</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {packages.map((pkg) => (
                  <tr key={pkg.id} className="border-b">
                    <td className="p-3 font-medium">{pkg.name}</td>
                    <td className="p-3">{pkg.speed}</td>
                    <td className="p-3">৳{pkg.monthly_price}</td>
                    <td className="p-3">
                      {pkg.is_active ? 'Active' : 'Inactive'}
                    </td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
  console.log('Edit clicked:', pkg)
  handleEdit(pkg)
                          }}
                          className="text-blue-600"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggle(pkg)}
                          className="text-orange-600"
                        >
                          {pkg.is_active ? 'Deactivate' : 'Activate'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(pkg)}
                          className="text-red-600"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
