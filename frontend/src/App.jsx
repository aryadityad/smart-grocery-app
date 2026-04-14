import React from 'react';
import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Dashboard from './pages/Dashboard';
import ShoppingList from './pages/ShoppingList';
import Pantry from './pages/Pantry';
import Budget from './pages/Budget';
import PriceComparison from './pages/PriceComparison';
import './index.css';

const navItems = [
  { path: '/', icon: '🏠', label: 'Dashboard' },
  { path: '/shopping', icon: '🛒', label: 'Shopping List' },
  { path: '/pantry', icon: '🥫', label: 'Pantry & Expiry' },
  { path: '/budget', icon: '💰', label: 'Budget Tracker' },
  { path: '/prices', icon: '🏷️', label: 'Price Comparison' },
];

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/shopping': 'Shopping List',
  '/pantry': 'Pantry & Expiry Tracker',
  '/budget': 'Budget Tracker',
  '/prices': 'Price Comparison',
};

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="logo-icon">🛒</span>
        <div>
          <h1>Smart Grocery</h1>
          <span>Your Kitchen Manager</span>
        </div>
      </div>
      <nav className="sidebar-nav">
        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">Smart Grocery App v1.0</div>
    </aside>
  );
}

function TopBar() {
  const location = useLocation();
  const title = PAGE_TITLES[location.pathname] || 'Smart Grocery';
  return (
    <div className="top-bar">
      <h2>{title}</h2>
      <div className="top-bar-right">
        <span className="text-sm text-muted">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />
        <div className="main-content">
          <TopBar />
          <main>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/shopping" element={<ShoppingList />} />
              <Route path="/pantry" element={<Pantry />} />
              <Route path="/budget" element={<Budget />} />
              <Route path="/prices" element={<PriceComparison />} />
            </Routes>
          </main>
        </div>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      </div>
    </BrowserRouter>
  );
}
