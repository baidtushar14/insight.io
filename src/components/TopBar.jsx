import React from 'react'
import './TopBar.css'

function BatteryIcon({ level }) {
  const color = level > 50 ? '#4ade80' : level > 20 ? '#facc15' : '#ef4444'
  return (
    <svg width="24" height="13" viewBox="0 0 24 13">
      <rect x="0.5" y="0.5" width="20" height="12" rx="2" stroke={color} strokeWidth="1.2" fill="none"/>
      <rect x="20.5" y="4" width="3" height="5" rx="1" fill={color} opacity="0.7"/>
      <rect x="1.5" y="1.5" width={Math.max(1, (level/100)*18)} height="10" rx="1.2" fill={color}/>
    </svg>
  )
}

function SignalIcon({ strength }) {
  const bars = strength === 'Strong' ? 4 : strength === 'Medium' ? 2 : 1
  return (
    <svg width="18" height="14" viewBox="0 0 18 14">
      {[0,1,2,3].map(i => (
        <rect key={i}
          x={i*4.5} y={14-(i+1)*3.5}
          width="3" height={(i+1)*3.5}
          rx="0.8"
          fill={i < bars ? '#4ade80' : 'rgba(255,255,255,0.2)'}
        />
      ))}
    </svg>
  )
}

export default function TopBar({ missionStatus, isPaused, setIsPaused, battery, signal, emergencyActive }) {
  return (
    <div className={`topbar ${emergencyActive ? 'topbar-emergency' : ''}`}>
      <div className="topbar-left">
        <div className="eric-logo">
          <span className="eric-text">ERIC</span>
          <span className="robotics-text">ROBOTICS</span>
        </div>
      </div>

      <div className="topbar-center">
        <div className="mission-pill">
          <span className="mission-dot" />
          <span className="mission-label">Status</span>
          <span className="mission-value">{missionStatus}</span>
          <button
            className={`pause-btn ${isPaused ? 'paused' : ''}`}
            onClick={() => setIsPaused(p => !p)}
            title={isPaused ? 'Resume' : 'Pause'}
          >
            {isPaused ? (
              <svg width="10" height="12" viewBox="0 0 10 12">
                <polygon points="0,0 10,6 0,12" fill="currentColor"/>
              </svg>
            ) : (
              <svg width="10" height="12" viewBox="0 0 10 12">
                <rect x="0" y="0" width="3.5" height="12" rx="1" fill="currentColor"/>
                <rect x="6.5" y="0" width="3.5" height="12" rx="1" fill="currentColor"/>
              </svg>
            )}
          </button>
        </div>

        <div className="status-indicators">
          <div className="status-chip">
            <BatteryIcon level={battery} />
            <span className="chip-val" style={{ color: battery > 50 ? '#4ade80' : battery > 20 ? '#facc15' : '#ef4444' }}>
              {Math.round(battery)}%
            </span>
          </div>
          <div className="status-chip">
            <SignalIcon strength={signal} />
            <span className="chip-label">Signal</span>
            <span className="chip-dot" style={{ background: '#4ade80' }} />
            <span className="chip-val" style={{ color: '#4ade80' }}>{signal}</span>
          </div>
          <div className="status-chip">
            <span className="chip-label">Failsafe</span>
            <span className="chip-dot" style={{ background: '#4ade80' }} />
            <span className="chip-val" style={{ color: '#4ade80' }}>Okay</span>
          </div>
          <div className="status-chip">
            <span className="chip-label">System</span>
            <span className="chip-dot" style={{ background: emergencyActive ? '#ef4444' : '#4ade80' }} />
            <span className="chip-val" style={{ color: emergencyActive ? '#ef4444' : '#4ade80' }}>
              {emergencyActive ? 'STOP' : 'Okay'}
            </span>
          </div>
        </div>
      </div>

      <div className="topbar-right" />
    </div>
  )
}
