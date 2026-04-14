import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { budgetAPI } from '../utils/api';

const CATEGORIES = ['Fruits & Vegetables', 'Dairy', 'Meat & Seafood', 'Bakery', 'Frozen', 'Beverages', 'Snacks', 'Household', 'Personal Care', 'Other'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const CATEGORY_ICONS = { 'Fruits & Vegetables': '🥬', 'Dairy': '🥛', 'Meat & Seafood': '🥩', 'Bakery': '🍞', 'Frozen': '🧊', 'Beverages': '🧃', 'Snacks': '🍿', 'Household': '🏠', 'Personal Care': '🧴', 'Other': '📦' };

export default function Budget() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [budget, setBudget] = useState(null);
  const [budgetInput, setBudgetInput] = useState('');
  const [editingBudget, setEditingBudget] = useState(false);
  const [showExpense, setShowExpense] = useState(false);
  const [expense, setExpense] = useState({ description: '', amount: '', category: 'Other', store: '' });

  const fetch = async () => {
    const res = await budgetAPI.getCurrent({ month, year });
    setBudget(res.data);
    setBudgetInput(res.data.totalBudget || '');
  };

  useEffect(() => { fetch(); }, [month, year]);

  const saveBudget = async () => {
    try {
      await budgetAPI.setBudget({ month, year, totalBudget: parseFloat(budgetInput) || 0 });
      toast.success('Budget updated!');
      setEditingBudget(false);
      fetch();
    } catch (err) { toast.error(err.message); }
  };

  const addExpense = async (e) => {
    e.preventDefault();
    if (!expense.description.trim() || !expense.amount) { toast.error('Fill required fields'); return; }
    try {
      await budgetAPI.addExpense({ ...expense, amount: parseFloat(expense.amount), month, year });
      toast.success('Expense added!');
      setExpense({ description: '', amount: '', category: 'Other', store: '' });
      setShowExpense(false);
      fetch();
    } catch (err) { toast.error(err.message); }
  };

  const deleteExpense = async (expenseId) => {
    if (!window.confirm('Delete this expense?')) return;
    await budgetAPI.deleteExpense(budget._id, expenseId);
    toast.success('Expense removed');
    fetch();
  };

  const pct = budget?.percentageUsed || 0;
  const barColor = pct > 90 ? 'red' : pct > 70 ? 'orange' : 'green';
  const spendByCategory = budget?.spendingByCategory || {};

  return (
    <div className="page">
      {/* Month/Year selector */}
      <div className="card" style={{ marginBottom: 24, padding: '16px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 700, fontSize: 14 }}>📅 Viewing:</span>
          <select className="form-select" style={{ width: 140 }} value={month} onChange={e => setMonth(Number(e.target.value))}>
            {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
          </select>
          <select className="form-select" style={{ width: 100 }} value={year} onChange={e => setYear(Number(e.target.value))}>
            {[2023, 2024, 2025, 2026].map(y => <option key={y}>{y}</option>)}
          </select>
          <button className="btn btn-primary btn-sm" onClick={() => { setMonth(now.getMonth() + 1); setYear(now.getFullYear()); }}>This Month</button>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Budget Overview */}
        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header">
              <div className="card-title">💰 Monthly Budget</div>
              <button className="btn btn-ghost btn-sm" onClick={() => setEditingBudget(v => !v)}>
                {editingBudget ? 'Cancel' : '✏️ Edit'}
              </button>
            </div>

            {editingBudget ? (
              <div style={{ display: 'flex', gap: 10 }}>
                <input
                  className="form-input"
                  type="number"
                  min="0"
                  placeholder="Enter budget amount"
                  value={budgetInput}
                  onChange={e => setBudgetInput(e.target.value)}
                />
                <button className="btn btn-primary" onClick={saveBudget}>Save</button>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div>
                    <div style={{ fontSize: 32, fontWeight: 800 }}>₹{budget?.totalSpent?.toFixed(2) || '0.00'}</div>
                    <div className="text-muted text-sm">of ₹{budget?.totalBudget?.toFixed(2) || '0.00'} budget</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 24, fontWeight: 800, color: budget?.remaining >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                      ₹{Math.abs(budget?.remaining || 0).toFixed(2)}
                    </div>
                    <div className="text-muted text-sm">{budget?.remaining >= 0 ? 'remaining' : 'over budget'}</div>
                  </div>
                </div>
                <div className="progress-bar" style={{ height: 12, marginBottom: 8 }}>
                  <div className={`progress-fill ${barColor}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                </div>
                <div className="text-sm text-muted">{pct}% of budget used</div>
                {pct > 90 && (
                  <div className="alert alert-danger" style={{ marginTop: 12, marginBottom: 0 }}>
                    <span className="alert-icon">🚨</span>
                    <span>You're {pct >= 100 ? 'over' : 'almost at'} your budget limit!</span>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Spending by Category */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 16 }}>📊 By Category</div>
            {Object.keys(spendByCategory).length === 0 ? (
              <p className="text-sm text-muted">No expenses yet</p>
            ) : (
              Object.entries(spendByCategory).sort((a, b) => b[1] - a[1]).map(([cat, amt]) => {
                const pctCat = budget?.totalBudget > 0 ? Math.round((amt / budget.totalBudget) * 100) : 0;
                return (
                  <div key={cat} style={{ marginBottom: 12 }}>
                    <div className="flex-between text-sm" style={{ marginBottom: 4 }}>
                      <span>{CATEGORY_ICONS[cat] || '📦'} {cat}</span>
                      <span style={{ fontWeight: 700 }}>₹{amt.toFixed(2)}</span>
                    </div>
                    <div className="progress-bar" style={{ height: 6 }}>
                      <div className="progress-fill green" style={{ width: `${pctCat}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Expenses List */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">🧾 Expenses</div>
            <button className="btn btn-primary btn-sm" onClick={() => setShowExpense(v => !v)}>
              {showExpense ? '✕ Cancel' : '+ Add Expense'}
            </button>
          </div>

          {showExpense && (
            <form onSubmit={addExpense} style={{ background: 'var(--bg)', borderRadius: 'var(--radius-sm)', padding: 16, marginBottom: 20 }}>
              <div className="form-group">
                <label className="form-label">Description *</label>
                <input className="form-input" value={expense.description} onChange={e => setExpense(v => ({ ...v, description: e.target.value }))} placeholder="e.g. Weekly grocery run" required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Amount (₹) *</label>
                  <input className="form-input" type="number" min="0" step="0.01" value={expense.amount} onChange={e => setExpense(v => ({ ...v, amount: e.target.value }))} placeholder="0.00" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-select" value={expense.category} onChange={e => setExpense(v => ({ ...v, category: e.target.value }))}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Store (optional)</label>
                <input className="form-input" value={expense.store} onChange={e => setExpense(v => ({ ...v, store: e.target.value }))} placeholder="e.g. DMart, Big Bazaar" />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Add Expense</button>
            </form>
          )}

          {(!budget?.expenses || budget.expenses.length === 0) ? (
            <div className="empty-state" style={{ padding: '30px 0' }}>
              <div className="empty-icon">🧾</div>
              <h3>No expenses yet</h3>
              <p>Add your first expense for {MONTHS[month - 1]}</p>
            </div>
          ) : (
            <div>
              {budget.expenses.slice().reverse().map(exp => (
                <div key={exp._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontSize: 22 }}>{CATEGORY_ICONS[exp.category] || '📦'}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{exp.description}</div>
                    <div className="text-muted text-sm">{exp.category}{exp.store ? ` · ${exp.store}` : ''} · {new Date(exp.date).toLocaleDateString()}</div>
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 16 }}>₹{exp.amount.toFixed(2)}</div>
                  <button className="btn btn-ghost btn-sm btn-icon" onClick={() => deleteExpense(exp._id)}>🗑️</button>
                </div>
              ))}
              <div style={{ paddingTop: 12, fontWeight: 700, display: 'flex', justifyContent: 'space-between' }}>
                <span>Total Spent</span>
                <span>₹{budget.totalSpent?.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
