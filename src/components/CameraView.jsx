import React, { useRef, useEffect, useState } from 'react'
import './CameraView.css'

// Draws a simulated industrial camera feed on canvas
function drawCameraFrame(ctx, w, h, frame) {
  // Background — industrial floor
  const grad = ctx.createLinearGradient(0, 0, 0, h)
  grad.addColorStop(0, '#2a2218')
  grad.addColorStop(0.45, '#3d3020')
  grad.addColorStop(0.46, '#8a7a60')
  grad.addColorStop(1, '#6b5e45')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  // Floor perspective grid
  ctx.strokeStyle = 'rgba(255,220,140,0.15)'
  ctx.lineWidth = 0.8
  const vp = { x: w / 2, y: h * 0.44 }
  for (let i = -8; i <= 8; i++) {
    ctx.beginPath()
    ctx.moveTo(vp.x + i * 30, vp.y)
    ctx.lineTo(vp.x + i * 160, h)
    ctx.stroke()
  }
  for (let j = 0; j < 6; j++) {
    const t = j / 5
    const ey = vp.y + (h - vp.y) * t
    ctx.beginPath()
    ctx.moveTo(0, ey)
    ctx.lineTo(w, ey)
    ctx.stroke()
  }

  // Yellow safety barrier
  const barrierY = h * 0.5 + Math.sin(frame * 0.04) * 1
  ctx.fillStyle = '#f5c400'
  // Left post
  ctx.fillRect(w * 0.28, barrierY - 18, 8, 50)
  // Right post (further)
  ctx.fillRect(w * 0.72, barrierY - 10, 7, 38)
  // Horizontal rail
  ctx.fillStyle = '#e8b800'
  ctx.fillRect(w * 0.28, barrierY - 12, w * 0.44, 8)
  // Diagonal stripes on rail
  ctx.save()
  ctx.beginPath()
  ctx.rect(w * 0.28, barrierY - 12, w * 0.44, 8)
  ctx.clip()
  ctx.strokeStyle = '#111'
  ctx.lineWidth = 3
  for (let s = -w * 0.44; s < w * 0.44 * 2; s += 12) {
    ctx.beginPath()
    ctx.moveTo(w * 0.28 + s, barrierY - 12)
    ctx.lineTo(w * 0.28 + s + 8, barrierY - 4)
    ctx.stroke()
  }
  ctx.restore()

  // Shelving unit in background
  ctx.fillStyle = 'rgba(80,65,45,0.7)'
  ctx.fillRect(w * 0.05, h * 0.1, w * 0.15, h * 0.32)
  ctx.fillRect(w * 0.82, h * 0.12, w * 0.13, h * 0.28)
  // Shelf lines
  ctx.strokeStyle = 'rgba(255,255,255,0.1)'
  ctx.lineWidth = 1
  for (let s = 1; s < 4; s++) {
    ctx.beginPath()
    ctx.moveTo(w * 0.05, h * 0.1 + (h * 0.32 / 4) * s)
    ctx.lineTo(w * 0.2, h * 0.1 + (h * 0.32 / 4) * s)
    ctx.stroke()
  }

  // Overhead lights
  for (let l = 0; l < 3; l++) {
    const lx = w * (0.2 + l * 0.3)
    const rad = ctx.createRadialGradient(lx, 0, 2, lx, 20, 120)
    rad.addColorStop(0, 'rgba(255,240,200,0.3)')
    rad.addColorStop(1, 'rgba(255,240,200,0)')
    ctx.fillStyle = rad
    ctx.fillRect(lx - 120, 0, 240, 140)
    // Light fixture
    ctx.fillStyle = '#e0d8c0'
    ctx.fillRect(lx - 18, 0, 36, 6)
  }

  // Moving robot indicator (faint, in distance)
  const rx = w * 0.5 + Math.sin(frame * 0.02) * 15
  ctx.fillStyle = 'rgba(50,50,50,0.9)'
  ctx.fillRect(rx - 18, vp.y + 5, 36, 22)
  // Robot wheels
  ctx.fillStyle = 'rgba(30,30,30,0.9)'
  ctx.beginPath(); ctx.arc(rx - 12, vp.y + 28, 5, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.arc(rx + 12, vp.y + 28, 5, 0, Math.PI * 2); ctx.fill()

  // Scan line effect
  const scanY = ((frame * 3) % h)
  const scanGrad = ctx.createLinearGradient(0, scanY - 8, 0, scanY + 8)
  scanGrad.addColorStop(0, 'rgba(255,255,255,0)')
  scanGrad.addColorStop(0.5, 'rgba(255,255,255,0.04)')
  scanGrad.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = scanGrad
  ctx.fillRect(0, scanY - 8, w, 16)

  // Vignette
  const vig = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.8)
  vig.addColorStop(0, 'rgba(0,0,0,0)')
  vig.addColorStop(1, 'rgba(0,0,0,0.55)')
  ctx.fillStyle = vig
  ctx.fillRect(0, 0, w, h)

  // Timestamp overlay
  ctx.fillStyle = 'rgba(74,222,128,0.85)'
  ctx.font = '7px monospace'
  const now = new Date()
  const ts = `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}:${now.getSeconds().toString().padStart(2,'0')}`
  ctx.fillText(`CAM-01  REC  ${ts}`, 5, h - 5)

  // Recording dot
  const blink = Math.floor(frame / 30) % 2 === 0
  if (blink) {
    ctx.fillStyle = '#ef4444'
    ctx.beginPath()
    ctx.arc(w - 8, h - 7, 3, 0, Math.PI * 2)
    ctx.fill()
  }
}

export default function CameraView({ zoomLevel, setZoomLevel }) {
  const canvasRef = useRef(null)
  const frameRef = useRef(0)
  const animRef = useRef(null)
  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    const animate = () => {
      animRef.current = requestAnimationFrame(animate)
      frameRef.current++
      const w = canvas.width, h = canvas.height
      drawCameraFrame(ctx, w, h, frameRef.current)
    }
    animate()
    return () => cancelAnimationFrame(animRef.current)
  }, [])

  // Set canvas size on expand/collapse
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.width = expanded ? 320 : 190
    canvas.height = expanded ? 200 : 120
  }, [expanded])

  const zoomDisplay = Math.round(0.5 + (zoomLevel / 100) * 3.5 * 10) / 10

  return (
    <div className={`camera-view ${expanded ? 'expanded' : ''}`}>
      <div className="camera-header">
        <span className="cam-label">
          <span className="cam-rec-dot" />
          CAM-01
        </span>
        <button className="cam-expand-btn" onClick={() => setExpanded(e => !e)} title={expanded ? 'Collapse' : 'Expand'}>
          {expanded ? (
            <svg width="10" height="10" viewBox="0 0 10 10"><path d="M1 9L9 1M1 1v4h4M9 9V5H5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" fill="none"/></svg>
          ) : (
            <svg width="10" height="10" viewBox="0 0 10 10"><path d="M1 1h4v4M9 9H5V5M1 9L9 1" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" fill="none"/></svg>
          )}
        </button>
      </div>

      <div className="camera-body">
        <div className="zoom-slider-col">
          <span className="zoom-icon">+</span>
          <input
            type="range"
            className="zoom-slider"
            min="0" max="100"
            value={zoomLevel}
            onChange={e => setZoomLevel(Number(e.target.value))}
            orient="vertical"
          />
          <span className="zoom-icon">−</span>
          <span className="zoom-value">{zoomDisplay}x</span>
        </div>
        <canvas ref={canvasRef} className="cam-canvas" width={190} height={120} />
      </div>
    </div>
  )
}
