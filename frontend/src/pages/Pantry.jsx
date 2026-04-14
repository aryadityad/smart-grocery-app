import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { pantryAPI } from '../utils/api';

const CATEGORIES = ['Fruits & Vegetables', 'Dairy', 'Meat & Seafood', 'Bakery', 'Frozen', 'Beverages', 'Snacks', 'Household', 'Personal Care', 'Other'];
const UNITS = ['pcs', 'kg', 'g', 'L', 'mL', 'pack', 'dozen'];
const LOCATIONS = ['Fridge', 'Freezer', 'Pantry', 'Cabinet', 'Other'];

const STATUS_CONFIG = {
  expired: { color: 'var(--danger)', bg: '#ffebee', badge: 'badge-danger', icon: '💀', label: 'Expired' },
  critical: { color: '#e65100', bg: '#fff3e0', badge: 'badge-warning', icon: '🔥', label: 'Expires in ≤3 days' },
  warning: { color: 'var(--warning)', bg: '#fffde7', badge: 'badge-warning', icon: '⚠️', label: 'Expires in ≤7 days' },
  good: { color: 'var(--success)', bg: '#e8f5e9', badge: 'badge-success', icon: '✅', label: 'Good' },
};

function PantryModal({ item, onClose, onSave }) {
  const today = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState(item ? {
    ...item,
    expiryDate: item.expiryDate ? item.expiryDate.split('T')[0] : '',
    purchaseDate: item.purchaseDate ? item.purchaseDate.split('T')[0] : today,
  } : { name: '', category: 'Other', quantity: 1, unit: 'pcs', expiryDate: '', purchaseDate: today, storageLocation: 'Pantry', brand: '', notes: '' });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Name required'); return; }
    if (!form.expiryDate) { toast.error('Expiry date required'); return; }
    try {
      if (item) {
        await pantryAPI.update(item._id, form);
        toast.success('Item updated!');
      } else {
        await pantryAPI.create(form);
        toast.success('Item added to pantry!');
      }
      onSave();
    } catch (err) { toast.error(err.message); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{item ? 'Edit Pantry Item' : 'Add to Pantry'}</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Item Name *</label>
              <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Milk, Eggs..." required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-select" value={form.category} onChange={e => set('category', e.target.value)}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Storage Location</label>
                <select className="form-select" value={form.storageLocation} onChange={e => set('storageLocation', e.target.value)}>
                  {LOCATIONS.map(l => <option key={l}>{l}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Quantity</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input className="form-input" type="number" min="0" step="0.1" value={form.quantity} onChange={e => set('quantity', e.target.value)} style={{ flex: 1 }} />
                  <select className="form-select" value={form.unit} onChange={e => set('unit', e.target.value)} style={{ width: 80 }}>
                    {UNITS.map(u => <option key={u}>{u}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Brand (optional)</label>
                <input className="form-input" value={form.brand} onChange={e => set('brand', e.target.value)} placeholder="Brand name" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Purchase Date</label>
                <input className="form-input" type="date" value={form.purchaseDate} onChange={e => set('purchaseDate', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Expiry Date *</label>
                <input className="form-input" type="date" value={form.expiryDate} onChange={e => set('expiryDate', e.target.value)} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Notes</label>
              <input className="form-input" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Optional notes..." />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{item ? 'Update' : 'Add to Pantry'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Pantry() {
  const [items, setItems] = useState([]);
  const [alerts, setAlerts] = useState({ expired: 0, critical: 0, warning: 0 });
  const [filter, setFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const fetchItems = async () => {
    const [itemsRes, alertsRes] = await Promise.all([pantryAPI.getAll(), pantryAPI.getAlerts()]);
    setItems(itemsRes.data || []);
    setAlerts(alertsRes.data || { expired: 0, critical: 0, warning: 0 });
  };

  useEffect(() => { fetchItems(); }, []);

  const deleteItem = async (id) => {
    if (!window.confirm('Remove item from pantry?')) return;
    await pantryAPI.delete(id);
    toast.success('Item removed');
    fetchItems();
  };

  const markConsumed = async (id) => {
    await pantryAPI.update(id, { isConsumed: true });
    toast.success('Marked as consumed!');
    fetchItems();
  };

  const filtered = filter === 'all' ? items
    : filter === 'expired' ? items.filter(i => i.expiryStatus === 'expired')
    : filter === 'critical' ? items.filter(i => i.expiryStatus === 'critical')
    : filter === 'warning' ? items.filter(i => ['warning', 'critical'].includes(i.expiryStatus))
    : items;

  return (
    <div className="page">
      {/* Alert Summary */}
      {(alerts.expired > 0 || alerts.critical > 0 || alerts.warning > 0) && (
        <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
          {alerts.expired > 0 && (
            <div className="alert alert-danger" style={{ flex: 1, minWidth: 200, marginBottom: 0 }}>
              <span className="alert-icon">💀</span>
              <div><strong>{alerts.expired} Expired</strong><br /><span style={{ fontSize: 12 }}>Remove immediately</span></div>
            </div>
          )}
          {alerts.critical > 0 && (
            <div className="alert alert-danger" style={{ flex: 1, minWidth: 200, marginBottom: 0 }}>
              <span className="alert-icon">🔥</span>
              <div><strong>{alerts.critical} Critical</strong><br /><span style={{ fontSize: 12 }}>Expires in ≤3 days</span></div>
            </div>
          )}
          {alerts.warning > 0 && (
            <div className="alert alert-warning" style={{ flex: 1, minWidth: 200, marginBottom: 0 }}>
              <span className="alert-icon">⚠️</span>
              <div><strong>{alerts.warning} Warning</strong><br /><span style={{ fontSize: 12 }}>Expires in ≤7 days</span></div>
            </div>
          )}
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">🥫 Pantry Items</div>
            <div className="card-subtitle">{items.length} items tracked</div>
          </div>
          <button className="btn btn-primary" onClick={() => { setEditItem(null); setShowModal(true); }}>+ Add Item</button>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
          {[
            { key: 'all', label: `All (${items.length})` },
            { key: 'expired', label: `💀 Expired (${alerts.expired})` },
            { key: 'critical', label: `🔥 Critical (${alerts.critical})` },
            { key: 'warning', label: `⚠️ Expiring Soon (${alerts.warning})` },
          ].map(f => (
            <button
              key={f.key}
              className={`btn btn-sm ${filter === f.key ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setFilter(f.key)}
            >{f.label}</button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🥫</div>
            <h3>No items here</h3>
            <p>Add pantry items to track their expiry dates</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Quantity</th>
                  <th>Expiry Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => {
                  const cfg = STATUS_CONFIG[item.expiryStatus] || STATUS_CONFIG.good;
                  return (
                    <tr key={item._id} style={{ background: ['expired', 'critical'].includes(item.expiryStatus) ? cfg.bg : undefined }}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{item.name}</div>
                        {item.brand && <div className="text-muted text-sm">{item.brand}</div>}
                      </td>
                      <td><span className="chip">{item.category}</span></td>
                      <td>{item.storageLocation}</td>
                      <td>{item.quantity} {item.unit}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{new Date(item.expiryDate).toLocaleDateString()}</div>
                        <div className="text-sm" style={{ color: cfg.color }}>
                          {item.daysUntilExpiry < 0 ? `${Math.abs(item.daysUntilExpiry)}d ago` : `${item.daysUntilExpiry}d left`}
                        </div>
                      </td>
                      <td><span className={`badge ${cfg.badge}`}>{cfg.icon} {cfg.label}</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-ghost btn-sm btn-icon" title="Edit" onClick={() => { setEditItem(item); setShowModal(true); }}>✏️</button>
                          <button className="btn btn-ghost btn-sm btn-icon" title="Mark Consumed" onClick={() => markConsumed(item._id)}>✅</button>
                          <button className="btn btn-ghost btn-sm btn-icon" title="Delete" onClick={() => deleteItem(item._id)}>🗑️</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <PantryModal
          item={editItem}
          onClose={() => { setShowModal(false); setEditItem(null); }}
          onSave={() => { setShowModal(false); setEditItem(null); fetchItems(); }}
        />
      )}
    </div>
  );
}
