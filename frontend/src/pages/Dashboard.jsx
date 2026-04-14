import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { pantryAPI, budgetAPI, shoppingListAPI } from '../utils/api';

export default function Dashboard() {
  const [alerts, setAlerts] = useState({ expired: 0, critical: 0, warning: 0 });
  const [budget, setBudget] = useState(null);
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      pantryAPI.getAlerts(),
      budgetAPI.getCurrent(),
      shoppingListAPI.getAll(),
    ]).then(([alertRes, budgetRes, listRes]) => {
      setAlerts(alertRes.data);
      setBudget(budgetRes.data);
      setLists(listRes.data || []);
    }).finally(() => setLoading(false));
  }, []);

  const activeList = lists.find(l => !l.isCompleted);
  const now = new Date();

  return (
    <div className="page">
      {/* Expiry Alerts */}
      {(alerts.expired > 0 || alerts.critical > 0) && (
        <div style={{ marginBottom: 24 }}>
          {alerts.expired > 0 && (
            <div className="alert alert-danger">
              <span className="alert-icon">🚨</span>
              <div>
                <strong>{alerts.expired} item(s) have expired!</strong>
                <div style={{ fontSize: 13, marginTop: 2 }}>
                  Please check your pantry and remove expired items.{' '}
                  <Link to="/pantry" style={{ color: 'inherit', fontWeight: 700 }}>View Pantry →</Link>
                </div>
              </div>
            </div>
          )}
          {alerts.critical > 0 && (
            <div className="alert alert-warning">
              <span className="alert-icon">⚠️</span>
              <div>
                <strong>{alerts.critical} item(s) expiring within 3 days</strong>
                <div style={{ fontSize: 13, marginTop: 2 }}>
                  Use these items soon to avoid waste.{' '}
                  <Link to="/pantry" style={{ color: 'inherit', fontWeight: 700 }}>View Pantry →</Link>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon green">🛒</div>
          <div>
            <div className="stat-value">{activeList?.items?.length || 0}</div>
            <div className="stat-label">Items in Active List</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">🥫</div>
          <div>
            <div className="stat-value">{alerts.warning + alerts.critical + alerts.expired}</div>
            <div className="stat-label">Expiry Alerts</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">💰</div>
          <div>
            <div className="stat-value">₹{budget?.totalSpent?.toFixed(0) || 0}</div>
            <div className="stat-label">Spent This Month</div>
          </div>
        </div>
        <div className="stat-card">
          <div className={`stat-icon ${(budget?.remaining || 0) >= 0 ? 'green' : 'red'}`}>📊</div>
          <div>
            <div className="stat-value">₹{budget?.remaining?.toFixed(0) || 0}</div>
            <div className="stat-label">Budget Remaining</div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* Budget Summary */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">💰 Budget Overview</div>
              <div className="card-subtitle">{now.toLocaleString('default', { month: 'long' })} {now.getFullYear()}</div>
            </div>
            <Link to="/budget" className="btn btn-ghost btn-sm">View →</Link>
          </div>
          {budget ? (
            <>
              <div className="flex-between mb-4">
                <span className="text-sm text-muted">₹{budget.totalSpent?.toFixed(2)} of ₹{budget.totalBudget?.toFixed(2)}</span>
                <span className="text-sm" style={{ fontWeight: 700, color: budget.percentageUsed > 90 ? 'var(--danger)' : 'var(--primary)' }}>
                  {budget.percentageUsed}% used
                </span>
              </div>
              <div className="progress-bar">
                <div
                  className={`progress-fill ${budget.percentageUsed > 90 ? 'red' : budget.percentageUsed > 70 ? 'orange' : 'green'}`}
                  style={{ width: `${Math.min(budget.percentageUsed, 100)}%` }}
                />
              </div>
              {budget.totalBudget === 0 && (
                <p className="text-sm text-muted mt-4">
                  No budget set yet. <Link to="/budget">Set your monthly budget →</Link>
                </p>
              )}
            </>
          ) : <p className="text-sm text-muted">Loading...</p>}
        </div>

        {/* Recent Shopping List */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">🛒 Active Shopping List</div>
              <div className="card-subtitle">{activeList?.name || 'No active list'}</div>
            </div>
            <Link to="/shopping" className="btn btn-ghost btn-sm">View →</Link>
          </div>
          {activeList ? (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {activeList.items.slice(0, 5).map(item => (
                  <div key={item._id} className="flex-between" style={{ fontSize: 14 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 16 }}>{item.isPurchased ? '✅' : '⭕'}</span>
                      <span style={{ textDecoration: item.isPurchased ? 'line-through' : 'none', color: item.isPurchased ? 'var(--text-muted)' : 'var(--text)' }}>
                        {item.name}
                      </span>
                    </span>
                    <span className="text-muted text-sm">{item.quantity} {item.unit}</span>
                  </div>
                ))}
                {activeList.items.length > 5 && (
                  <p className="text-sm text-muted">+{activeList.items.length - 5} more items</p>
                )}
              </div>
            </>
          ) : (
            <div className="empty-state" style={{ padding: '20px 0' }}>
              <div className="empty-icon" style={{ fontSize: 32 }}>🛒</div>
              <p className="text-sm text-muted">No active list. <Link to="/shopping">Create one →</Link></p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Links */}
      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-title" style={{ marginBottom: 16 }}>⚡ Quick Actions</div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/shopping" className="btn btn-primary">🛒 New Shopping List</Link>
          <Link to="/pantry" className="btn btn-outline">🥫 Add Pantry Item</Link>
          <Link to="/budget" className="btn btn-outline">💰 Log Expense</Link>
          <Link to="/prices" className="btn btn-outline">🏷️ Compare Prices</Link>
        </div>
      </div>
    </div>
  );
}
