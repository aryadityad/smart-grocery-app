import React, { useEffect, useState, useRef } from 'react';
import toast from 'react-hot-toast';
import { shoppingListAPI, suggestionsAPI } from '../utils/api';

const CATEGORIES = ['Fruits & Vegetables', 'Dairy', 'Meat & Seafood', 'Bakery', 'Frozen', 'Beverages', 'Snacks', 'Household', 'Personal Care', 'Other'];
const UNITS = ['pcs', 'kg', 'g', 'L', 'mL', 'pack', 'dozen'];

function AutocompleteInput({ value, onChange, onSelect }) {
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef();

  useEffect(() => {
    if (!value || value.length < 1) { setSuggestions([]); return; }
    const timer = setTimeout(() => {
      suggestionsAPI.get(value).then(res => {
        setSuggestions(res.data || []);
        setOpen(true);
      }).catch(() => {});
    }, 200);
    return () => clearTimeout(timer);
  }, [value]);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="autocomplete-wrapper" ref={ref}>
      <input
        className="form-input"
        placeholder="Search or type item name..."
        value={value}
        onChange={e => onChange(e.target.value)}
        onFocus={() => { if (suggestions.length) setOpen(true); }}
        autoComplete="off"
      />
      {open && suggestions.length > 0 && (
        <div className="autocomplete-dropdown">
          {suggestions.map((s, i) => (
            <div
              key={i}
              className="autocomplete-item"
              onMouseDown={() => { onSelect(s); setOpen(false); }}
            >
              <span>🔍</span>
              <span>{s.name}</span>
              <span className="autocomplete-category">{s.category}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ItemModal({ listId, item, onClose, onSave }) {
  const [form, setForm] = useState(item || { name: '', category: 'Other', quantity: 1, unit: 'pcs', estimatedPrice: '', store: '', note: '' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Item name required'); return; }
    try {
      if (item) {
        await shoppingListAPI.updateItem(listId, item._id, form);
        toast.success('Item updated!');
      } else {
        await shoppingListAPI.addItem(listId, form);
        toast.success('Item added!');
      }
      onSave();
    } catch (err) { toast.error(err.message); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{item ? 'Edit Item' : 'Add Item'}</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Item Name *</label>
              <AutocompleteInput
                value={form.name}
                onChange={v => set('name', v)}
                onSelect={s => setForm(f => ({ ...f, name: s.name, category: s.category }))}
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-select" value={form.category} onChange={e => set('category', e.target.value)}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Quantity</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input className="form-input" type="number" min="1" value={form.quantity} onChange={e => set('quantity', e.target.value)} style={{ flex: 1 }} />
                  <select className="form-select" value={form.unit} onChange={e => set('unit', e.target.value)} style={{ width: 80 }}>
                    {UNITS.map(u => <option key={u}>{u}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Estimated Price (₹)</label>
                <input className="form-input" type="number" min="0" step="0.01" value={form.estimatedPrice} onChange={e => set('estimatedPrice', e.target.value)} placeholder="0.00" />
              </div>
              <div className="form-group">
                <label className="form-label">Store (optional)</label>
                <input className="form-input" value={form.store} onChange={e => set('store', e.target.value)} placeholder="e.g. Big Bazaar" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Note</label>
              <input className="form-input" value={form.note} onChange={e => set('note', e.target.value)} placeholder="Optional note..." />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{item ? 'Update' : 'Add Item'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function NewListModal({ onClose, onCreated }) {
  const [name, setName] = useState(`Shopping - ${new Date().toLocaleDateString()}`);
  const [budget, setBudget] = useState('');
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await shoppingListAPI.create({ name, totalBudget: parseFloat(budget) || 0 });
      toast.success('List created!');
      onCreated(res.data);
    } catch (err) { toast.error(err.message); }
  };
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">New Shopping List</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">List Name *</label>
              <input className="form-input" value={name} onChange={e => setName(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Budget for this trip (₹)</label>
              <input className="form-input" type="number" min="0" value={budget} onChange={e => setBudget(e.target.value)} placeholder="0.00" />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Create List</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ShoppingList() {
  const [lists, setLists] = useState([]);
  const [activeListId, setActiveListId] = useState(null);
  const [showNewList, setShowNewList] = useState(false);
  const [showItemModal, setShowItemModal] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const activeList = lists.find(l => l._id === activeListId);

  const fetchLists = async () => {
    const res = await shoppingListAPI.getAll();
    setLists(res.data || []);
    if (!activeListId && res.data?.length > 0) setActiveListId(res.data[0]._id);
  };

  useEffect(() => { fetchLists(); }, []);

  const toggleItem = async (itemId, current) => {
    try {
      await shoppingListAPI.updateItem(activeListId, itemId, { isPurchased: !current });
      fetchLists();
    } catch (err) { toast.error(err.message); }
  };

  const deleteItem = async (itemId) => {
    try {
      await shoppingListAPI.deleteItem(activeListId, itemId);
      toast.success('Item removed');
      fetchLists();
    } catch (err) { toast.error(err.message); }
  };

  const deleteList = async (id) => {
    if (!window.confirm('Delete this list?')) return;
    await shoppingListAPI.delete(id);
    toast.success('List deleted');
    setActiveListId(null);
    fetchLists();
  };

  const purchased = activeList?.items?.filter(i => i.isPurchased) || [];
  const remaining = activeList?.items?.filter(i => !i.isPurchased) || [];
  const progress = activeList?.items?.length ? Math.round((purchased.length / activeList.items.length) * 100) : 0;

  return (
    <div className="page">
      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* List Selector */}
        <div>
          <div className="flex-between mb-4">
            <h3 style={{ fontSize: 15, fontWeight: 700 }}>My Lists</h3>
            <button className="btn btn-primary btn-sm" onClick={() => setShowNewList(true)}>+ New List</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {lists.length === 0 && (
              <div className="card">
                <div className="empty-state" style={{ padding: '20px 0' }}>
                  <div className="empty-icon" style={{ fontSize: 32 }}>🛒</div>
                  <p className="text-sm text-muted">No lists yet. Create your first one!</p>
                </div>
              </div>
            )}
            {lists.map(list => (
              <div
                key={list._id}
                className="card"
                style={{ cursor: 'pointer', border: list._id === activeListId ? '2px solid var(--primary)' : undefined, padding: 16 }}
                onClick={() => setActiveListId(list._id)}
              >
                <div className="flex-between">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{list.name}</div>
                    <div className="text-muted text-sm">{list.items?.length || 0} items · ₹{list.totalSpent?.toFixed(2) || 0} spent</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {list.isCompleted && <span className="badge badge-success">Done</span>}
                    <button className="btn btn-ghost btn-sm btn-icon" onClick={e => { e.stopPropagation(); deleteList(list._id); }}>🗑️</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active List */}
        <div>
          {activeList ? (
            <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">{activeList.name}</div>
                  <div className="card-subtitle">{purchased.length}/{activeList.items.length} items · ₹{activeList.estimatedTotal?.toFixed(2)} est.</div>
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => { setEditItem(null); setShowItemModal(true); }}>+ Add Item</button>
              </div>

              {activeList.items.length > 0 && (
                <div style={{ marginBottom: 20 }}>
                  <div className="flex-between text-sm text-muted mb-4" style={{ marginBottom: 8 }}>
                    <span>Progress</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill green" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              )}

              {activeList.items.length === 0 ? (
                <div className="empty-state" style={{ padding: '30px 0' }}>
                  <div className="empty-icon">🛒</div>
                  <h3>Empty list</h3>
                  <p>Add items to get started</p>
                </div>
              ) : (
                <>
                  {remaining.length > 0 && (
                    <>
                      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 10 }}>To Buy</div>
                      {remaining.map(item => (
                        <div key={item._id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                          <button style={{ background: 'none', border: '2px solid var(--border)', borderRadius: '50%', width: 22, height: 22, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }} onClick={() => toggleItem(item._id, false)} />
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, fontSize: 14 }}>{item.name}</div>
                            <div className="text-muted text-sm">{item.quantity} {item.unit} · {item.category}{item.store ? ` · ${item.store}` : ''}</div>
                          </div>
                          <div style={{ fontWeight: 700, fontSize: 14 }}>₹{(item.estimatedPrice * item.quantity).toFixed(2)}</div>
                          <button className="btn btn-ghost btn-sm btn-icon" onClick={() => { setEditItem(item); setShowItemModal(true); }}>✏️</button>
                          <button className="btn btn-ghost btn-sm btn-icon" onClick={() => deleteItem(item._id)}>🗑️</button>
                        </div>
                      ))}
                    </>
                  )}
                  {purchased.length > 0 && (
                    <>
                      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', margin: '16px 0 10px' }}>Purchased ✅</div>
                      {purchased.map(item => (
                        <div key={item._id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid var(--border)', opacity: 0.6 }}>
                          <button style={{ background: 'var(--primary)', border: 'none', borderRadius: '50%', width: 22, height: 22, cursor: 'pointer', color: 'white', fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }} onClick={() => toggleItem(item._id, true)}>✓</button>
                          <div style={{ flex: 1, textDecoration: 'line-through' }}>
                            <div style={{ fontWeight: 600, fontSize: 14 }}>{item.name}</div>
                            <div className="text-muted text-sm">{item.quantity} {item.unit}</div>
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                  <div style={{ marginTop: 16, padding: '12px 0', borderTop: '2px solid var(--border)', display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                    <span>Estimated Total</span>
                    <span>₹{activeList.estimatedTotal?.toFixed(2)}</span>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="card">
              <div className="empty-state">
                <div className="empty-icon">👈</div>
                <h3>Select a list</h3>
                <p>Choose a list from the left or create a new one</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {showNewList && (
        <NewListModal
          onClose={() => setShowNewList(false)}
          onCreated={(list) => { setShowNewList(false); setActiveListId(list._id); fetchLists(); }}
        />
      )}
      {showItemModal && activeList && (
        <ItemModal
          listId={activeListId}
          item={editItem}
          onClose={() => { setShowItemModal(false); setEditItem(null); }}
          onSave={() => { setShowItemModal(false); setEditItem(null); fetchLists(); }}
        />
      )}
    </div>
  );
}
