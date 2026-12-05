
import { useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import type { Zone } from './zoneTypes'
import { supabase } from './supabase'

type Props = {
  zones: Zone[]
  setZones: Dispatch<SetStateAction<Zone[]>>
}

function ZoneManagement({ zones, setZones }: Props) {
  const [zoneName, setZoneName] = useState('')
  const [zoneCode, setZoneCode] = useState('')
  const [subZoneName, setSubZoneName] = useState('')
  const [blockName, setBlockName] = useState('')
  const [selectedZone, setSelectedZone] = useState('')
  const [selectedSubZone, setSelectedSubZone] = useState('')
  const [loading, setLoading] = useState(false)

  const addZone = async () => {
    if (!zoneName.trim() || !zoneCode.trim() || loading) return
    setLoading(true)

    const { data, error } = await supabase
      .from('zones')
      .insert({
        name: zoneName.trim(),
        code: zoneCode.trim(),
      })
      .select()
      .single()

    setLoading(false)

    if (error) {
      alert('Zone Save Error: ' + error.message)
      return
    }

    setZones((current) => [
      ...current,
      {
        id: data.id,
        name: data.name,
        code: data.code,
        subZones: [],
      },
    ])

    setZoneName('')
    setZoneCode('')
    alert('Zone successfully saved!')
  }

  const addSubZone = async () => {
    if (!subZoneName.trim() || !selectedZone || loading) return
    setLoading(true)

    const { data, error } = await supabase
      .from('sub_zones')
      .insert({
        zone_id: selectedZone,
        name: subZoneName.trim(),
      })
      .select()
      .single()

    setLoading(false)

    if (error) {
      alert('Sub-Zone Save Error: ' + error.message)
      return
    }

    setZones((current) =>
      current.map((zone) =>
        zone.id === selectedZone
          ? {
              ...zone,
              subZones: [
                ...zone.subZones,
                {
                  id: data.id,
                  name: data.name,
                  blocks: [],
                },
              ],
            }
          : zone
      )
    )

    setSubZoneName('')
    alert('Sub-Zone successfully saved!')
  }

  const addBlock = async () => {
    if (!blockName.trim() || !selectedZone || !selectedSubZone || loading) return
    setLoading(true)

    const { data, error } = await supabase
      .from('blocks')
      .insert({
        sub_zone_id: selectedSubZone,
        name: blockName.trim(),
      })
      .select()
      .single()

    setLoading(false)

    if (error) {
      alert('Block Save Error: ' + error.message)
      return
    }

    setZones((current) =>
      current.map((zone) =>
        zone.id === selectedZone
          ? {
              ...zone,
              subZones: zone.subZones.map((subZone) =>
                subZone.id === selectedSubZone
                  ? {
                      ...subZone,
                      blocks: [
                        ...subZone.blocks,
                        {
                          id: data.id,
                          name: data.name,
                        },
                      ],
                    }
                  : subZone
              ),
            }
          : zone
      )
    )

    setBlockName('')
    alert('Block successfully saved!')
  }

  const editZone = async (id: string, oldName: string, oldCode: string) => {
    const name = prompt('Enter new Zone Name:', oldName)
    if (name === null || !name.trim()) return

    const code = prompt('Enter new Zone Code:', oldCode)
    if (code === null || !code.trim()) return

    setLoading(true)

    const { error } = await supabase
      .from('zones')
      .update({
        name: name.trim(),
        code: code.trim(),
      })
      .eq('id', id)

    setLoading(false)

    if (error) {
      alert('Zone Update Error: ' + error.message)
      return
    }

    setZones((current) =>
      current.map((zone) =>
        zone.id === id
          ? { ...zone, name: name.trim(), code: code.trim() }
          : zone
      )
    )

    alert('Zone updated successfully!')
  }

  const deleteZone = async (id: string) => {
    if (!confirm('Are you sure you want to delete this Zone?')) return

    setLoading(true)

    const { data: children, error: checkError } = await supabase
      .from('sub_zones')
      .select('id')
      .eq('zone_id', id)
      .limit(1)

    if (checkError) {
      setLoading(false)
      alert('Zone Check Error: ' + checkError.message)
      return
    }

    if (children && children.length > 0) {
      setLoading(false)
      alert('Please delete all Sub-Zones before deleting this Zone.')
      return
    }

    const { error } = await supabase
      .from('zones')
      .delete()
      .eq('id', id)

    setLoading(false)

    if (error) {
      alert('Zone Delete Error: ' + error.message)
      return
    }

    setZones((current) => current.filter((zone) => zone.id !== id))
    alert('Zone deleted successfully!')
  }

  const editSubZone = async (
    zoneId: string,
    subZoneId: string,
    oldName: string
  ) => {
    const name = prompt('Enter new Sub-Zone Name:', oldName)
    if (name === null || !name.trim()) return

    setLoading(true)

    const { error } = await supabase
      .from('sub_zones')
      .update({ name: name.trim() })
      .eq('id', subZoneId)

    setLoading(false)

    if (error) {
      alert('Sub-Zone Update Error: ' + error.message)
      return
    }

    setZones((current) =>
      current.map((zone) =>
        zone.id === zoneId
          ? {
              ...zone,
              subZones: zone.subZones.map((subZone) =>
                subZone.id === subZoneId
                  ? { ...subZone, name: name.trim() }
                  : subZone
              ),
            }
          : zone
      )
    )

    alert('Sub-Zone updated successfully!')
  }

  const deleteSubZone = async (zoneId: string, subZoneId: string) => {
    if (!confirm('Are you sure you want to delete this Sub-Zone?')) return

    setLoading(true)

    const { data: children, error: checkError } = await supabase
      .from('blocks')
      .select('id')
      .eq('sub_zone_id', subZoneId)
      .limit(1)

    if (checkError) {
      setLoading(false)
      alert('Block Check Error: ' + checkError.message)
      return
    }

    if (children && children.length > 0) {
      setLoading(false)
      alert('Please delete all Blocks before deleting this Sub-Zone.')
      return
    }

    const { error } = await supabase
      .from('sub_zones')
      .delete()
      .eq('id', subZoneId)

    setLoading(false)

    if (error) {
      alert('Sub-Zone Delete Error: ' + error.message)
      return
    }

    setZones((current) =>
      current.map((zone) =>
        zone.id === zoneId
          ? {
              ...zone,
              subZones: zone.subZones.filter(
                (subZone) => subZone.id !== subZoneId
              ),
            }
          : zone
      )
    )

    if (selectedSubZone === subZoneId) {
      setSelectedSubZone('')
    }

    alert('Sub-Zone deleted successfully!')
  }

  const editBlock = async (
    zoneId: string,
    subZoneId: string,
    blockId: string,
    oldName: string
  ) => {
    const name = prompt('Enter new Block Name:', oldName)
    if (name === null || !name.trim()) return

    setLoading(true)

    const { error } = await supabase
      .from('blocks')
      .update({ name: name.trim() })
      .eq('id', blockId)

    setLoading(false)

    if (error) {
      alert('Block Update Error: ' + error.message)
      return
    }

    setZones((current) =>
      current.map((zone) =>
        zone.id === zoneId
          ? {
              ...zone,
              subZones: zone.subZones.map((subZone) =>
                subZone.id === subZoneId
                  ? {
                      ...subZone,
                      blocks: subZone.blocks.map((block) =>
                        block.id === blockId
                          ? { ...block, name: name.trim() }
                          : block
                      ),
                    }
                  : subZone
              ),
            }
          : zone
      )
    )

    alert('Block updated successfully!')
  }

  const deleteBlock = async (
    zoneId: string,
    subZoneId: string,
    blockId: string
  ) => {
    if (!confirm('Are you sure you want to delete this Block?')) return

    setLoading(true)

    const { error } = await supabase
      .from('blocks')
      .delete()
      .eq('id', blockId)

    setLoading(false)

    if (error) {
      alert('Block Delete Error: ' + error.message)
      return
    }

    setZones((current) =>
      current.map((zone) =>
        zone.id === zoneId
          ? {
              ...zone,
              subZones: zone.subZones.map((subZone) =>
                subZone.id === subZoneId
                  ? {
                      ...subZone,
                      blocks: subZone.blocks.filter(
                        (block) => block.id !== blockId
                      ),
                    }
                  : subZone
              ),
            }
          : zone
      )
    )

    alert('Block deleted successfully!')
  }

  const activeZone = zones.find(
    (zone) => zone.id === selectedZone
  )

  return (
    <div className="settings-layout">
      <div className="settings-heading">
        <h2>Zone Management</h2>
        <p>Manage Zone, Sub-Zone and Block locations</p>
      </div>

      <div className="settings-card">
        <h3>Add New Zone</h3>
        <div className="zone-form">
          <input
            value={zoneName}
            onChange={(e) => setZoneName(e.target.value)}
            placeholder="Zone Name"
          />
          <input
            value={zoneCode}
            onChange={(e) => setZoneCode(e.target.value)}
            placeholder="Zone Code"
          />
          <button onClick={addZone} disabled={loading}>
            {loading ? 'Saving...' : 'Add Zone'}
          </button>
        </div>
      </div>

      <div className="settings-card">
        <h3>Add Sub-Zone</h3>
        <div className="zone-form">
          <select
            value={selectedZone}
            onChange={(e) => {
              setSelectedZone(e.target.value)
              setSelectedSubZone('')
            }}
          >
            <option value="">Select Zone</option>
            {zones.map((zone) => (
              <option key={zone.id} value={zone.id}>
                {zone.name}
              </option>
            ))}
          </select>

          <input
            value={subZoneName}
            onChange={(e) => setSubZoneName(e.target.value)}
            placeholder="Sub-Zone Name"
          />
          <button onClick={addSubZone} disabled={loading}>
            {loading ? 'Saving...' : 'Add Sub-Zone'}
          </button>
        </div>
      </div>

      <div className="settings-card">
        <h3>Add Block</h3>
        <div className="zone-form">
          <select
            value={selectedZone}
            onChange={(e) => {
              setSelectedZone(e.target.value)
              setSelectedSubZone('')
            }}
          >
            <option value="">Select Zone</option>
            {zones.map((zone) => (
              <option key={zone.id} value={zone.id}>
                {zone.name}
              </option>
            ))}
          </select>

          <select
            value={selectedSubZone}
            onChange={(e) => setSelectedSubZone(e.target.value)}
          >
            <option value="">Select Sub-Zone</option>
            {activeZone?.subZones.map((subZone) => (
              <option key={subZone.id} value={subZone.id}>
                {subZone.name}
              </option>
            ))}
          </select>

          <input
            value={blockName}
            onChange={(e) => setBlockName(e.target.value)}
            placeholder="Block Name"
          />
          <button onClick={addBlock} disabled={loading}>
            {loading ? 'Saving...' : 'Add Block'}
          </button>
        </div>
      </div>

      <div className="settings-card">
        <h3>Zone List</h3>

        {zones.length === 0 ? (
          <p>No zones added yet.</p>
        ) : (
          zones.map((zone) => (
            <div key={zone.id} className="zone-list-item">
              <strong>{zone.name} ({zone.code})</strong>
              <button
                onClick={() => editZone(zone.id, zone.name, zone.code)}
                disabled={loading}
              >
                Edit
              </button>
              <button
                onClick={() => deleteZone(zone.id)}
                disabled={loading}
              >
                Delete
              </button>

              {zone.subZones.map((subZone) => (
                <div key={subZone.id} className="zone-sub-item">
                  <strong>{subZone.name}</strong>
                  <button
                    onClick={() =>
                      editSubZone(zone.id, subZone.id, subZone.name)
                    }
                    disabled={loading}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteSubZone(zone.id, subZone.id)}
                    disabled={loading}
                  >
                    Delete
                  </button>

                  {subZone.blocks.map((block) => (
                    <div key={block.id} className="zone-block-item">
                      {block.name}
                      <button
                        onClick={() =>
                          editBlock(
                            zone.id,
                            subZone.id,
                            block.id,
                            block.name
                          )
                        }
                        disabled={loading}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() =>
                          deleteBlock(zone.id, subZone.id, block.id)
                        }
                        disabled={loading}
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default ZoneManagement
