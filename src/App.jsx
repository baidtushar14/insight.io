import React, { useState, useEffect, useRef, useCallback } from 'react'
import TopBar from './components/TopBar.jsx'
import Sidebar from './components/Sidebar.jsx'
import MapView from './components/MapView.jsx'
import CameraView from './components/CameraView.jsx'
import Controls from './components/Controls.jsx'
import './App.css'

export default function App() {
  const [mode, setMode] = useState('AUTO') // AUTO | MANUAL
  const [missionStatus, setMissionStatus] = useState('On Mission 1234')
  const [isPaused, setIsPaused] = useState(false)
  const [battery, setBattery] = useState(100)
  const [signal, setSignal] = useState('Strong')
  const [keysPressed, setKeysPressed] = useState(new Set())
  const [zoomLevel, setZoomLevel] = useState(50)
  const [robotPos, setRobotPos] = useState({ x: 0.42, y: 0.44 }) // normalized 0-1
  const [robotAngle, setRobotAngle] = useState(0)
  const [emergencyActive, setEmergencyActive] = useState(false)
  const [initiating, setInitiating] = useState(false)
  const [activeNav, setActiveNav] = useState('map')

  // Simulate battery drain
  useEffect(() => {
    const t = setInterval(() => {
      setBattery(b => Math.max(0, b - 0.05))
    }, 1000)
    return () => clearInterval(t)
  }, [])

  // Robot movement via keyboard
  useEffect(() => {
    const down = e => {
      const k = e.key.toLowerCase()
      if (['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)) {
        e.preventDefault()
        setKeysPressed(prev => new Set([...prev, k]))
      }
    }
    const up = e => {
      const k = e.key.toLowerCase()
      setKeysPressed(prev => { const n = new Set(prev); n.delete(k); return n })
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up) }
  }, [])

  // Move robot based on keys
  useEffect(() => {
    if (mode !== 'MANUAL' || emergencyActive || isPaused) return
    const interval = setInterval(() => {
      const speed = 0.002
      const rotSpeed = 3
      setKeysPressed(keys => {
        if (keys.has('a') || keys.has('arrowleft')) setRobotAngle(a => a - rotSpeed)
        if (keys.has('d') || keys.has('arrowright')) setRobotAngle(a => a + rotSpeed)
        if (keys.has('w') || keys.has('arrowup')) {
          setRobotPos(p => {
            setRobotAngle(angle => {
              const rad = (angle * Math.PI) / 180
              return angle
            })
            return p
          })
          setRobotAngle(angle => {
            const rad = (angle * Math.PI) / 180
            setRobotPos(p => ({
              x: Math.max(0.05, Math.min(0.95, p.x + Math.sin(rad) * speed)),
              y: Math.max(0.05, Math.min(0.95, p.y - Math.cos(rad) * speed))
            }))
            return angle
          })
        }
        if (keys.has('s') || keys.has('arrowdown')) {
          setRobotAngle(angle => {
            const rad = (angle * Math.PI) / 180
            setRobotPos(p => ({
              x: Math.max(0.05, Math.min(0.95, p.x - Math.sin(rad) * speed)),
              y: Math.max(0.05, Math.min(0.95, p.y + Math.cos(rad) * speed))
            }))
            return angle
          })
        }
        return keys
      })
    }, 16)
    return () => clearInterval(interval)
  }, [mode, emergencyActive, isPaused])

  const handleInitiate = () => {
    if (emergencyActive) return
    setInitiating(true)
    setTimeout(() => { setInitiating(false); setMissionStatus('On Mission 1235') }, 2000)
  }

  const handleEmergency = () => {
    setEmergencyActive(e => !e)
    if (!emergencyActive) {
      setMissionStatus('EMERGENCY STOP')
      setIsPaused(true)
    } else {
      setMissionStatus('On Mission 1234')
      setIsPaused(false)
    }
  }

  return (
    <div className="dashboard">
      <TopBar
        missionStatus={missionStatus}
        isPaused={isPaused}
        setIsPaused={setIsPaused}
        battery={battery}
        signal={signal}
        emergencyActive={emergencyActive}
      />
      <div className="dashboard-body">
        <Sidebar activeNav={activeNav} setActiveNav={setActiveNav} />
        <div className="main-area">
          <div className="map-container">
            <MapView
              robotPos={robotPos}
              robotAngle={robotAngle}
              zoomLevel={zoomLevel}
              emergencyActive={emergencyActive}
            />
            <div className="map-label-badge">Map View</div>
          </div>
          <CameraView zoomLevel={zoomLevel} setZoomLevel={setZoomLevel} />
        </div>
        <Controls
          mode={mode}
          setMode={setMode}
          keysPressed={keysPressed}
          setKeysPressed={setKeysPressed}
          onInitiate={handleInitiate}
          onEmergency={handleEmergency}
          emergencyActive={emergencyActive}
          initiating={initiating}
          robotPos={robotPos}
          robotAngle={robotAngle}
          setRobotPos={setRobotPos}
          setRobotAngle={setRobotAngle}
          isPaused={isPaused}
        />
      </div>
    </div>
  )
}
