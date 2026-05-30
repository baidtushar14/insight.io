import React, { useState, useCallback } from 'react'
import './Controls.css'

function DirectionalPad({ keysPressed, onKey, onKeyUp, mode, isPaused }) {
  const disabled = mode !== 'MANUAL' || isPaused

  const dirs = [
    { key: 'w', label: 'W', row: 0, col: 1, arrow: '↑' },
    { key: 'a', label: 'A', row: 1, col: 0, arrow: '←' },
    { key: 's', label: 'S', row: 1, col: 1, arrow: '↓' },
    { key: 'd', label: 'D', row: 1, col: 2, arrow: '→' },
  ]

  return (
    <div className={`dpad-container ${disabled ? 'dpad-disabled' : ''}`}>
      <div className="dpad-label">
        {disabled ? (mode !== 'MANUAL' ? 'SWITCH TO MANUAL' : 'PAUSED') : 'WASD / ARROWS'}
      </div>
      <div className="dpad">
        {dirs.map(({ key, label, row, col, arrow }) => {
          const active = keysPressed.has(key) || keysPressed.has(`arrow${['up','down','left','right'][['w','s','a','d'].indexOf(key)]}`)
          return (
            <button
              key={key}
              className={`dpad-btn ${active ? 'active' : ''}`}
              style={{ gridRow: row + 1, gridColumn: col + 1 }}
              onMouseDown={() => !disabled && onKey(key)}
              onMouseUp={() => onKeyUp(key)}
              onMouseLeave={() => onKeyUp(key)}
              onTouchStart={e => { e.preventDefault(); !disabled && onKey(key) }}
              onTouchEnd={e => { e.preventDefault(); onKeyUp(key) }}
              disabled={disabled}
              title={key.toUpperCase()}
            >
              <span>{arrow}</span>
            </button>
          )
        })}
        {/* Center dot */}
        <div className="dpad-center" style={{ gridRow: 1, gridColumn: 1 }} />
        <div className="dpad-center" style={{ gridRow: 1, gridColumn: 3 }} />
      </div>
    </div>
  )
}

export default function Controls({
  mode, setMode,
  keysPressed, setKeysPressed,
  onInitiate, onEmergency,
  emergencyActive, initiating,
  robotPos, robotAngle,
  setRobotPos, setRobotAngle,
  isPaused
}) {
  const [confirmEmergency, setConfirmEmergency] = useState(false)

  const handleKey = useCallback((key) => {
    setKeysPressed(prev => new Set([...prev, key]))
  }, [setKeysPressed])

  const handleKeyUp = useCallback((key) => {
    setKeysPressed(prev => { const n = new Set(prev); n.delete(key); return n })
  }, [setKeysPressed])

  const handleEmergencyClick = () => {
    if (!emergencyActive) {
      if (!confirmEmergency) {
        setConfirmEmergency(true)
        setTimeout(() => setConfirmEmergency(false), 2500)
        return
      }
    }
    setConfirmEmergency(false)
    onEmergency()
  }

  return (
    <div className="controls-panel">
      {/* Mode Toggle */}
      <div className="mode-toggle-group">
        <span className="controls-section-label">MODE</span>
        <div className="mode-toggle">
          <button
            className={`mode-btn ${mode === 'AUTO' ? 'active' : ''}`}
            onClick={() => setMode('AUTO')}
          >AUTO</button>
          <button
            className={`mode-btn ${mode === 'MANUAL' ? 'active' : ''}`}
            onClick={() => setMode('MANUAL')}
          >MANUAL</button>
        </div>
      </div>

      {/* Initiate Button */}
      <button
        className={`initiate-btn ${initiating ? 'initiating' : ''} ${emergencyActive ? 'disabled' : ''}`}
        onClick={onInitiate}
        disabled={emergencyActive || initiating}
      >
        <span>{initiating ? 'INITIATING...' : 'INITIATE'}</span>
        {!initiating && (
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.3"/>
            <path d="M6 8H10M10 8L8 6M10 8L8 10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </button>

      {/* Emergency Stop */}
      <div className="emergency-group">
        <button
          className={`emergency-btn ${emergencyActive ? 'active' : ''} ${confirmEmergency ? 'confirm' : ''}`}
          onClick={handleEmergencyClick}
          title={emergencyActive ? 'Click to resume' : confirmEmergency ? 'Click again to confirm' : 'Emergency Stop'}
        >
          <div className="emergency-ring" />
          <div className="emergency-inner">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <path d="M11 4L14 9H8L11 4Z" fill="currentColor" opacity="0.9"/>
              <path d="M11 18L8 13H14L11 18Z" fill="currentColor" opacity="0.9"/>
              <path d="M4 11L9 8V14L4 11Z" fill="currentColor" opacity="0.9"/>
              <path d="M18 11L13 14V8L18 11Z" fill="currentColor" opacity="0.9"/>
            </svg>
          </div>
          <span className="emergency-label">
            {emergencyActive ? 'RESUME' : confirmEmergency ? 'CONFIRM?' : 'EMERGENCY\nSTOP'}
          </span>
        </button>
      </div>

      {/* Directional Pad */}
      <DirectionalPad
        keysPressed={keysPressed}
        onKey={handleKey}
        onKeyUp={handleKeyUp}
        mode={mode}
        isPaused={isPaused}
      />

      {/* Robot telemetry mini-display */}
      <div className="telemetry-mini">
        <div className="telem-row">
          <span className="telem-k">HDG</span>
          <span className="telem-v">{((robotAngle % 360) + 360) % 360 | 0}°</span>
        </div>
        <div className="telem-row">
          <span className="telem-k">X</span>
          <span className="telem-v">{(robotPos.x * 100).toFixed(1)}m</span>
        </div>
        <div className="telem-row">
          <span className="telem-k">Y</span>
          <span className="telem-v">{(robotPos.y * 100).toFixed(1)}m</span>
        </div>
      </div>
    </div>
  )
}
