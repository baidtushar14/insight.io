import React from 'react'
import './Sidebar.css'

const navItems = [
  {
    id: 'grid', icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect x="1" y="1" width="6.5" height="6.5" rx="1.2" stroke="currentColor" strokeWidth="1.4"/>
        <rect x="10.5" y="1" width="6.5" height="6.5" rx="1.2" stroke="currentColor" strokeWidth="1.4"/>
        <rect x="1" y="10.5" width="6.5" height="6.5" rx="1.2" stroke="currentColor" strokeWidth="1.4"/>
        <rect x="10.5" y="10.5" width="6.5" height="6.5" rx="1.2" stroke="currentColor" strokeWidth="1.4"/>
      </svg>
    )
  },
  {
    id: 'map', icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M6 2L1 4V16L6 14L12 16L17 14V2L12 4L6 2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
        <line x1="6" y1="2" x2="6" y2="14" stroke="currentColor" strokeWidth="1.4"/>
        <line x1="12" y1="4" x2="12" y2="16" stroke="currentColor" strokeWidth="1.4"/>
      </svg>
    )
  },
  {
    id: 'location', icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <circle cx="9" cy="7.5" r="2.5" stroke="currentColor" strokeWidth="1.4"/>
        <path d="M9 1.5C6.1 1.5 3.5 3.9 3.5 7.5C3.5 12 9 16.5 9 16.5C9 16.5 14.5 12 14.5 7.5C14.5 3.9 11.9 1.5 9 1.5Z" stroke="currentColor" strokeWidth="1.4"/>
      </svg>
    )
  },
  {
    id: 'robot', icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect x="3" y="7" width="12" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.4"/>
        <path d="M6 7V5C6 3.9 7 3 9 3C11 3 12 3.9 12 5V7" stroke="currentColor" strokeWidth="1.4"/>
        <circle cx="6.5" cy="10.5" r="1" fill="currentColor"/>
        <circle cx="11.5" cy="10.5" r="1" fill="currentColor"/>
        <line x1="9" y1="3" x2="9" y2="1.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
        <circle cx="9" cy="1.5" r="0.8" fill="currentColor"/>
      </svg>
    )
  },
  {
    id: 'clock', icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <circle cx="9" cy="9" r="7.5" stroke="currentColor" strokeWidth="1.4"/>
        <path d="M9 5V9L12 11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      </svg>
    )
  },
  {
    id: 'analytics', icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <polyline points="2,14 6,9 9,11 13,5 16,7" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" fill="none"/>
        <line x1="2" y1="16" x2="16" y2="16" stroke="currentColor" strokeWidth="1.4"/>
      </svg>
    )
  },
]

const bottomItems = [
  {
    id: 'user', icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <circle cx="9" cy="6" r="3.5" stroke="currentColor" strokeWidth="1.4"/>
        <path d="M2 16.5C2 13.5 5 11 9 11C13 11 16 13.5 16 16.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      </svg>
    )
  }
]

export default function Sidebar({ activeNav, setActiveNav }) {
  return (
    <div className="sidebar">
      <div className="sidebar-quick-goal" onClick={() => {}}>
        <button className="quick-goal-btn">
          QUICK GOAL
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.3"/>
            <path d="M6 8H10M10 8L8 6M10 8L8 10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
          </svg>
        </button>
      </div>

      <nav className="sidebar-nav">
        {navItems.map(item => (
          <button
            key={item.id}
            className={`nav-btn ${activeNav === item.id ? 'active' : ''}`}
            onClick={() => setActiveNav(item.id)}
            title={item.id}
          >
            {item.icon}
            {activeNav === item.id && <span className="nav-active-bar" />}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        {bottomItems.map(item => (
          <button key={item.id} className="nav-btn" title={item.id}>
            {item.icon}
          </button>
        ))}
      </div>
    </div>
  )
}
