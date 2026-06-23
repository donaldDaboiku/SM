import { useCallback, useEffect, useState } from 'react'
import { inventoryApi } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { canManageInventory } from '../utils/permissions'
import { EmptyState, LoadingState } from '../components/PageStates'

function formatMoney(amount) {
  if (amount == null) return '—'
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount)
}

export default function Inventory() {
  const { user } = useAuth()
  const canManage = canManageInventory(user)

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [adjustItem, setAdjustItem] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [itemForm, setItemForm] = useState({
    name: '',
    category: '',
    sku: '',
    quantity: '0',
    unit: 'pcs',
    reorder_level: '0',
    unit_cost: '',
  })
  const [adjustForm, setAdjustForm] = useState({ type: 'in', quantity: '1', note: '' })

  const loadItems = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await inventoryApi.items(search ? { search } : {})
      setItems(response.data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    const timer = setTimeout(loadItems, 250)
    return () => clearTimeout(timer)
  }, [loadItems])

  const handleAddItem = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await inventoryApi.createItem({
        ...itemForm,
        quantity: Number(itemForm.quantity),
        reorder_level: Number(itemForm.reorder_level),
        unit_cost: itemForm.unit_cost ? Number(itemForm.unit_cost) : null,
      })
      setShowAdd(false)
      setItemForm({
        name: '',
        category: '',
        sku: '',
        quantity: '0',
        unit: 'pcs',
        reorder_level: '0',
        unit_cost: '',
      })
      setMessage('Item added to inventory.')
      loadItems()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleAdjust = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await inventoryApi.adjust(adjustItem.id, {
        ...adjustForm,
        quantity: Number(adjustForm.quantity),
      })
      setAdjustItem(null)
      setAdjustForm({ type: 'in', quantity: '1', note: '' })
      setMessage('Stock updated.')
      loadItems()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h1>Inventory</h1>
          <p className="muted">School supplies, furniture, and equipment stock levels.</p>
        </div>
        <div className="panel-actions">
          <input
            type="search"
            className="search-input"
            placeholder="Search items"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {canManage && (
            <button type="button" className="btn btn-primary" onClick={() => setShowAdd(true)}>
              Add item
            </button>
          )}
        </div>
      </div>

      {loading && <LoadingState label="Loading inventory..." />}
      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      {!loading && items.length === 0 && (
        <EmptyState message="No inventory items yet." />
      )}

      {!loading && items.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>SKU</th>
                <th>Qty</th>
                <th>Reorder at</th>
                <th>Unit cost</th>
                {canManage && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className={item.is_low_stock ? 'row-warning' : ''}>
                  <td>
                    {item.name}
                    {item.is_low_stock && (
                      <span className="badge badge-warning" style={{ marginLeft: '0.5rem' }}>
                        Low
                      </span>
                    )}
                  </td>
                  <td>{item.category || '—'}</td>
                  <td>{item.sku || '—'}</td>
                  <td>
                    {item.quantity} {item.unit || ''}
                  </td>
                  <td>{item.reorder_level || '—'}</td>
                  <td>{formatMoney(item.unit_cost)}</td>
                  {canManage && (
                    <td>
                      <button type="button" onClick={() => setAdjustItem(item)}>
                        Adjust stock
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showAdd && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <h2>Add inventory item</h2>
            <form className="entity-form" onSubmit={handleAddItem}>
              <div className="form-grid">
                <label className="full-width">
                  Name
                  <input
                    value={itemForm.name}
                    onChange={(e) => setItemForm((f) => ({ ...f, name: e.target.value }))}
                    required
                  />
                </label>
                <label>
                  Category
                  <input
                    value={itemForm.category}
                    onChange={(e) => setItemForm((f) => ({ ...f, category: e.target.value }))}
                  />
                </label>
                <label>
                  SKU
                  <input
                    value={itemForm.sku}
                    onChange={(e) => setItemForm((f) => ({ ...f, sku: e.target.value }))}
                  />
                </label>
                <label>
                  Quantity
                  <input
                    type="number"
                    min="0"
                    value={itemForm.quantity}
                    onChange={(e) => setItemForm((f) => ({ ...f, quantity: e.target.value }))}
                  />
                </label>
                <label>
                  Unit
                  <input
                    value={itemForm.unit}
                    onChange={(e) => setItemForm((f) => ({ ...f, unit: e.target.value }))}
                  />
                </label>
                <label>
                  Reorder level
                  <input
                    type="number"
                    min="0"
                    value={itemForm.reorder_level}
                    onChange={(e) => setItemForm((f) => ({ ...f, reorder_level: e.target.value }))}
                  />
                </label>
                <label>
                  Unit cost
                  <input
                    type="number"
                    min="0"
                    value={itemForm.unit_cost}
                    onChange={(e) => setItemForm((f) => ({ ...f, unit_cost: e.target.value }))}
                  />
                </label>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAdd(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : 'Add item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {adjustItem && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <h2>Adjust stock — {adjustItem.name}</h2>
            <p className="muted">Current quantity: {adjustItem.quantity}</p>
            <form className="entity-form" onSubmit={handleAdjust}>
              <div className="form-grid">
                <label>
                  Type
                  <select
                    value={adjustForm.type}
                    onChange={(e) => setAdjustForm((f) => ({ ...f, type: e.target.value }))}
                  >
                    <option value="in">Stock in</option>
                    <option value="out">Stock out</option>
                    <option value="adjustment">Set exact quantity</option>
                  </select>
                </label>
                <label>
                  Quantity
                  <input
                    type="number"
                    min="1"
                    value={adjustForm.quantity}
                    onChange={(e) => setAdjustForm((f) => ({ ...f, quantity: e.target.value }))}
                    required
                  />
                </label>
                <label className="full-width">
                  Note
                  <input
                    value={adjustForm.note}
                    onChange={(e) => setAdjustForm((f) => ({ ...f, note: e.target.value }))}
                  />
                </label>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setAdjustItem(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Updating...' : 'Update stock'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
