import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { pricesAPI } from '../utils/api';

const CATEGORIES = ['Fruits & Vegetables', 'Dairy', 'Meat & Seafood', 'Bakery', 'Frozen', 'Beverages', 'Snacks', 'Household', 'Personal Care', 'Other'];
const UNITS = ['pcs', 'kg', 'g', 'L', 'mL', 'pack', 'dozen'];

function AddPriceModal({ onClose, onSave }) {
  const [form, setForm] = useState({ itemName: '', category: 'Other', store: '', price: '', unit: 'pcs', quantity: 1, brand: '' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.itemName.trim() || !form.store.trim() || !form.price) { toast.error('Fill required fields'); return; }
    try {
      await pricesAPI.add({ ...form, price: parseFloat(form.price), quantity: parseFloat(form.quantity) });
      toast.success('Price entry added!');
      onSave();
    } catch (err) { toast.error(err.message); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">Add Price Entry</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Item Name *</label>
              <input className="form-input" value={form.itemName} onChange={e => set('itemName', e.target.value)} placeholder="e.g. Full Cream Milk" required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-select" value={form.category} onChange={e => set('category', e.target.value)}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Store / Supermarket *</label>
                <input className="form-input" value={form.store} onChange={e => set('store', e.target.value)} placeholder="e.g. DMart, Big Bazaar" required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Price (₹) *</label>
                <input className="form-input" type="number" min="0" step="0.01" value={form.price} onChange={e => set('price', e.target.value)} placeholder="0.00" required />
              </div>
              <div className="form-group">
                <label className="form-label">Quantity / Size</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input className="form-input" type="number" min="0.1" step="0.1" value={form.quantity} onChange={e => set('quantity', e.target.value)} style={{ flex: 1 }} />
                  <select className="form-select" value={form.unit} onChange={e => set('unit', e.target.value)} style={{ width: 80 }}>
                    {UNITS.map(u => <option key={u}>{u}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Brand (optional)</label>
              <input className="form-input" value={form.brand} onChange={e => set('brand', e.target.value)} placeholder="Brand name" />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Add Entry</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function PriceComparison() {
  const [entries, setEntries] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [comparison, setComparison] = useState(null);
  const [comparing, setComparing] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const fetchEntries = async () => {
    const res = await pricesAPI.getAll();
    setEntries(res.data || []);
  };

  useEffect(() => { fetchEntries(); }, []);

  const handleCompare = async () => {
    if (!searchQuery.trim()) { toast.error('Enter an item name to compare'); return; }
    setComparing(true);
    try {
      const res = await pricesAPI.compare(searchQuery);
      setComparison(res);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setComparing(false);
    }
  };

  const deleteEntry = async (id) => {
    await pricesAPI.delete(id);
    toast.success('Entry deleted');
    fetchEntries();
    if (comparison) handleCompare();
  };

  // Group entries by item name
  const grouped = entries.reduce((acc, e) => {
    const key = e.itemName.toLowerCase();
    if (!acc[key]) acc[key] = { name: e.itemName, entries: [] };
    acc[key].entries.push(e);
    return acc;
  }, {});

  const savings = comparison?.data?.length > 1
    ? (comparison.data[comparison.data.length - 1].pricePerUnit - comparison.data[0].pricePerUnit).toFixed(2)
    : null;

  return (
    <div className="page">
      {/* Search & Compare */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="card-title" style={{ marginBottom: 16 }}>🔍 Compare Prices Across Stores</div>
        <div style={{ display: 'flex', gap: 12 }}>
          <input
            className="form-input"
            placeholder="Search item name (e.g. Milk, Rice, Eggs)..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleCompare()}
            style={{ flex: 1 }}
          />
          <button className="btn btn-primary" onClick={handleCompare} disabled={comparing}>
            {comparing ? '⏳ Searching...' : '🔍 Compare'}
          </button>
          <button className="btn btn-outline" onClick={() => setShowModal(true)}>+ Add Price</button>
        </div>
      </div>

      {/* Comparison Results */}
      {comparison && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="card-header">
            <div>
              <div className="card-title">📊 Price Comparison: "{searchQuery}"</div>
              <div className="card-subtitle">{comparison.data.length} store(s) found</div>
            </div>
            {comparison.cheapest && (
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>BEST PRICE AT</div>
                <div style={{ fontWeight: 800, color: 'var(--success)', fontSize: 18 }}>{comparison.cheapest.store}</div>
              </div>
            )}
          </div>

          {comparison.data.length === 0 ? (
            <div className="empty-state" style={{ padding: '20px 0' }}>
              <div className="empty-icon">🔍</div>
              <h3>No results</h3>
              <p>No price entries found for "{searchQuery}". Add some using the button above.</p>
            </div>
          ) : (
            <>
              {savings && parseFloat(savings) > 0 && (
                <div className="alert alert-success" style={{ marginBottom: 16 }}>
                  <span className="alert-icon">💡</span>
                  <div>
                    <strong>You can save ₹{savings}/unit</strong> by shopping at <strong>{comparison.cheapest.store}</strong> instead of the most expensive option.
                  </div>
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {comparison.data.map((entry, idx) => {
                  const isCheapest = idx === 0;
                  const pctMore = idx > 0
                    ? Math.round(((entry.pricePerUnit - comparison.data[0].pricePerUnit) / comparison.data[0].pricePerUnit) * 100)
                    : 0;
                  return (
                    <div
                      key={entry._id}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 16,
                        padding: '16px',
                        borderRadius: 'var(--radius-sm)',
                        border: `2px solid ${isCheapest ? 'var(--success)' : 'var(--border)'}`,
                        background: isCheapest ? '#e8f5e9' : 'var(--card)',
                        position: 'relative'
                      }}
                    >
                      <div style={{ fontSize: 28, width: 40, textAlign: 'center' }}>
                        {idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 16 }}>{entry.store}</div>
                        <div className="text-muted text-sm">
                          {entry.itemName}{entry.brand ? ` · ${entry.brand}` : ''} · {entry.quantity} {entry.unit}
                        </div>
                        <div className="text-muted text-sm">
                          Recorded: {new Date(entry.recordedAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 24, fontWeight: 800, color: isCheapest ? 'var(--success)' : 'var(--text)' }}>
                          ₹{entry.price.toFixed(2)}
                        </div>
                        <div className="text-muted text-sm">₹{entry.pricePerUnit.toFixed(2)} / {entry.unit}</div>
                        {pctMore > 0 && (
                          <div style={{ fontSize: 12, color: 'var(--danger)', fontWeight: 700 }}>+{pctMore}% more expensive</div>
                        )}
                      </div>
                      {isCheapest && (
                        <div style={{ position: 'absolute', top: -10, right: 12, background: 'var(--success)', color: 'white', fontSize: 11, fontWeight: 700, padding: '2px 10px', borderRadius: 999 }}>
                          BEST DEAL
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* All Price Entries */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">🏷️ All Price Records</div>
            <div className="card-subtitle">{entries.length} entries across {Object.keys(grouped).length} items</div>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>+ Add Price</button>
        </div>

        {entries.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏷️</div>
            <h3>No price data yet</h3>
            <p>Start adding prices from different stores to compare and save money</p>
            <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setShowModal(true)}>+ Add First Entry</button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Category</th>
                  <th>Store</th>
                  <th>Price</th>
                  <th>Size</th>
                  <th>Price/Unit</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {entries.map(e => (
                  <tr key={e._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{e.itemName}</div>
                      {e.brand && <div className="text-muted text-sm">{e.brand}</div>}
                    </td>
                    <td><span className="chip">{e.category}</span></td>
                    <td style={{ fontWeight: 600 }}>{e.store}</td>
                    <td style={{ fontWeight: 700 }}>₹{e.price.toFixed(2)}</td>
                    <td>{e.quantity} {e.unit}</td>
                    <td className="text-muted">₹{e.pricePerUnit.toFixed(2)}/{e.unit}</td>
                    <td className="text-muted text-sm">{new Date(e.recordedAt).toLocaleDateString()}</td>
                    <td>
                      <button className="btn btn-ghost btn-sm btn-icon" onClick={() => deleteEntry(e._id)}>🗑️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <AddPriceModal
          onClose={() => setShowModal(false)}
          onSave={() => { setShowModal(false); fetchEntries(); }}
        />
      )}
    </div>
  );
}
