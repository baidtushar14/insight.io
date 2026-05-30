import React, { useRef, useEffect, useState } from 'react'
import * as THREE from 'three'
import './MapView.css'

// Generate a realistic occupancy grid map (top-down warehouse-like floor plan)
function generateOccupancyMap() {
  const w = 120, h = 150
  const grid = Array.from({ length: h }, () => Array(w).fill(0))

  // Fill with free space
  // Outer walls
  for (let y = 10; y < h - 10; y++) {
    for (let x = 10; x < w - 10; x++) {
      grid[y][x] = 1 // free
    }
  }

  // Wall segments
  const walls = [
    // Horizontal walls
    [15, 30, 45, 30], [55, 30, 85, 30], [90, 30, 105, 30],
    [15, 55, 40, 55], [50, 55, 80, 55],
    [20, 80, 60, 80], [70, 80, 100, 80],
    [15, 105, 50, 105], [60, 105, 95, 105],
    // Vertical walls
    [45, 10, 45, 40], [70, 10, 70, 35],
    [30, 55, 30, 80], [85, 50, 85, 80],
    [50, 80, 50, 110], [75, 80, 75, 110],
    [40, 105, 40, 140], [80, 105, 80, 135],
  ]

  walls.forEach(([x1, y1, x2, y2]) => {
    for (let y = Math.min(y1,y2); y <= Math.max(y1,y2); y++) {
      for (let x = Math.min(x1,x2); x <= Math.max(x1,x2); x++) {
        if (y >= 0 && y < h && x >= 0 && x < w) grid[y][x] = 2 // wall
      }
    }
  })

  // Restricted zones (pink/red areas)
  const restricted = [
    [60, 15, 105, 55],
    [75, 55, 108, 85],
  ]
  restricted.forEach(([x1, y1, x2, y2]) => {
    for (let y = y1; y <= y2; y++) {
      for (let x = x1; x <= x2; x++) {
        if (y >= 0 && y < h && x >= 0 && x < w && grid[y][x] !== 2) {
          grid[y][x] = 3 // restricted
        }
      }
    }
  })

  return { grid, w, h }
}

export default function MapView({ robotPos, robotAngle, zoomLevel, emergencyActive }) {
  const canvasRef = useRef(null)
  const rendererRef = useRef(null)
  const sceneRef = useRef(null)
  const cameraRef = useRef(null)
  const robotMeshRef = useRef(null)
  const frameRef = useRef(null)
  const mapRef = useRef(null)
  const isDragging = useRef(false)
  const lastMouse = useRef({ x: 0, y: 0 })
  const cameraOffset = useRef({ x: 0, y: 0 })
  const [tilt, setTilt] = useState(55) // camera tilt angle

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    // Renderer
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    rendererRef.current = renderer

    // Scene
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0xd0cdc4)
    sceneRef.current = scene

    // Camera (perspective, top-down ish)
    const camera = new THREE.PerspectiveCamera(50, canvas.clientWidth / canvas.clientHeight, 0.1, 1000)
    camera.position.set(0, 18, 14)
    camera.lookAt(0, 0, 0)
    cameraRef.current = camera

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.7)
    scene.add(ambient)
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8)
    dirLight.position.set(10, 20, 10)
    dirLight.castShadow = true
    scene.add(dirLight)

    // Generate map
    const { grid, w, h } = generateOccupancyMap()
    mapRef.current = { grid, w, h }

    const scale = 0.18
    const offsetX = -(w * scale) / 2
    const offsetZ = -(h * scale) / 2

    // Floor
    const floorGeo = new THREE.PlaneGeometry(w * scale, h * scale)
    const floorMat = new THREE.MeshLambertMaterial({ color: 0xd8d4ca })
    const floor = new THREE.Mesh(floorGeo, floorMat)
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    scene.add(floor)

    // Walls as boxes
    const wallMat = new THREE.MeshLambertMaterial({ color: 0x1a1a1a })
    const restrictedMat = new THREE.MeshLambertMaterial({
      color: 0xff4466, transparent: true, opacity: 0.3
    })

    // Build wall geometry merged
    const wallPositions = []
    const restrictedRects = []

    // Scan grid for walls
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (grid[y][x] === 2) {
          wallPositions.push([
            offsetX + x * scale + scale / 2,
            0.15,
            offsetZ + y * scale + scale / 2
          ])
        }
      }
    }

    // Merge walls into instanced mesh
    if (wallPositions.length > 0) {
      const wallGeo = new THREE.BoxGeometry(scale * 1.05, 0.3, scale * 1.05)
      const instancedWalls = new THREE.InstancedMesh(wallGeo, wallMat, wallPositions.length)
      const dummy = new THREE.Object3D()
      wallPositions.forEach(([px, py, pz], i) => {
        dummy.position.set(px, py, pz)
        dummy.updateMatrix()
        instancedWalls.setMatrixAt(i, dummy.matrix)
      })
      instancedWalls.castShadow = true
      instancedWalls.receiveShadow = true
      scene.add(instancedWalls)
    }

    // Restricted zones
    const rects = [
      { x1: 60, y1: 15, x2: 105, y2: 55 },
      { x1: 75, y1: 55, x2: 108, y2: 85 },
    ]
    rects.forEach(({ x1, y1, x2, y2 }) => {
      const rw = (x2 - x1) * scale
      const rh = (y2 - y1) * scale
      const rGeo = new THREE.PlaneGeometry(rw, rh)
      const rMat = new THREE.MeshBasicMaterial({
        color: 0xff3355, transparent: true, opacity: 0.18, side: THREE.DoubleSide
      })
      const rMesh = new THREE.Mesh(rGeo, rMat)
      rMesh.rotation.x = -Math.PI / 2
      rMesh.position.set(
        offsetX + (x1 + (x2 - x1) / 2) * scale,
        0.01,
        offsetZ + (y1 + (y2 - y1) / 2) * scale
      )
      scene.add(rMesh)

      // Restricted zone border
      const borderGeo = new THREE.EdgesGeometry(new THREE.PlaneGeometry(rw, rh))
      const borderMat = new THREE.LineBasicMaterial({ color: 0xff2244, linewidth: 2 })
      const border = new THREE.LineSegments(borderGeo, borderMat)
      border.rotation.x = -Math.PI / 2
      border.position.copy(rMesh.position)
      border.position.y = 0.02
      scene.add(border)
    })

    // Scatter some obstacle dots (lidar scan dots)
    const dotCount = 300
    const dotGeo = new THREE.SphereGeometry(0.04, 4, 4)
    const dotMat = new THREE.MeshBasicMaterial({ color: 0x222222 })
    const dotInstance = new THREE.InstancedMesh(dotGeo, dotMat, dotCount)
    const dummy2 = new THREE.Object3D()
    for (let i = 0; i < dotCount; i++) {
      const dx = (Math.random() - 0.5) * w * scale * 0.85
      const dz = (Math.random() - 0.5) * h * scale * 0.85
      const gx = Math.floor((dx - offsetX) / scale)
      const gz = Math.floor((dz - offsetZ) / scale)
      const cell = (grid[gz]?.[gx] ?? 0)
      dummy2.position.set(dx, 0.05, dz)
      dummy2.updateMatrix()
      dotInstance.setMatrixAt(i, dummy2.matrix)
    }
    scene.add(dotInstance)

    // Robot mesh (simple AMR silhouette)
    const robotGroup = new THREE.Group()

    // Body
    const bodyGeo = new THREE.BoxGeometry(0.5, 0.22, 0.65)
    const bodyMat = new THREE.MeshLambertMaterial({ color: 0x111111 })
    const body = new THREE.Mesh(bodyGeo, bodyMat)
    body.position.y = 0.16
    robotGroup.add(body)

    // Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.08, 12)
    const wheelMat = new THREE.MeshLambertMaterial({ color: 0x333333 })
    const wheelPositions = [[-0.3, 0.12, 0.25], [0.3, 0.12, 0.25], [-0.3, 0.12, -0.25], [0.3, 0.12, -0.25]]
    wheelPositions.forEach(([wx, wy, wz]) => {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat)
      wheel.rotation.z = Math.PI / 2
      wheel.position.set(wx, wy, wz)
      robotGroup.add(wheel)
    })

    // Sensor dome
    const domeGeo = new THREE.SphereGeometry(0.12, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2)
    const domeMat = new THREE.MeshLambertMaterial({ color: 0x222222 })
    const dome = new THREE.Mesh(domeGeo, domeMat)
    dome.position.set(0, 0.3, 0)
    robotGroup.add(dome)

    // Direction indicator (antenna)
    const antGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.25, 6)
    const antMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 })
    const ant = new THREE.Mesh(antGeo, antMat)
    ant.position.set(0, 0.45, 0.25)
    robotGroup.add(ant)

    // Robot pose
    const rx = offsetX + robotPos.x * w * scale
    const rz = offsetZ + robotPos.y * h * scale
    robotGroup.position.set(rx, 0, rz)
    scene.add(robotGroup)
    robotMeshRef.current = robotGroup

    // Labels (canvas textures for zone text)
    function makeTextSprite(text, color = '#333') {
      const c = document.createElement('canvas')
      c.width = 256; c.height = 64
      const ctx = c.getContext('2d')
      ctx.font = 'bold 22px monospace'
      ctx.fillStyle = color
      ctx.fillText(text, 8, 42)
      const tex = new THREE.CanvasTexture(c)
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true })
      const sprite = new THREE.Sprite(mat)
      sprite.scale.set(1.8, 0.45, 1)
      return sprite
    }

    const label1 = makeTextSprite('PARKING LOT', '#555')
    label1.position.set(-3, 0.1, -4)
    scene.add(label1)

    const label2 = makeTextSprite('PLANT 12', '#555')
    label2.position.set(2.5, 0.1, -4.5)
    scene.add(label2)

    const label3 = makeTextSprite('CHARGING ST.', '#555')
    label3.position.set(-3, 0.1, 0)
    scene.add(label3)

    // Grid overlay lines
    const gridHelper = new THREE.GridHelper(w * scale, 20, 0xaaaaaa, 0xcccccc)
    gridHelper.position.y = 0.005
    gridHelper.material.transparent = true
    gridHelper.material.opacity = 0.15
    scene.add(gridHelper)

    // Resize handler
    const resize = () => {
      const w2 = canvas.clientWidth, h2 = canvas.clientHeight
      renderer.setSize(w2, h2, false)
      camera.aspect = w2 / h2
      camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()

    // Animate
    let t = 0
    const animate = () => {
      frameRef.current = requestAnimationFrame(animate)
      t += 0.016

      // Gentle robot hover bounce
      if (robotMeshRef.current) {
        robotMeshRef.current.position.y = Math.sin(t * 2) * 0.02
      }

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(frameRef.current)
      ro.disconnect()
      renderer.dispose()
    }
  }, [])

  // Update robot position and angle
  useEffect(() => {
    if (!robotMeshRef.current || !mapRef.current) return
    const { w, h } = mapRef.current
    const scale = 0.18
    const offsetX = -(w * scale) / 2
    const offsetZ = -(h * scale) / 2
    robotMeshRef.current.position.x = offsetX + robotPos.x * w * scale
    robotMeshRef.current.position.z = offsetZ + robotPos.y * h * scale
    robotMeshRef.current.rotation.y = -(robotAngle * Math.PI) / 180
  }, [robotPos, robotAngle])

  // Zoom → camera height
  useEffect(() => {
    if (!cameraRef.current) return
    const h = 10 + ((100 - zoomLevel) / 100) * 25
    cameraRef.current.position.y = h
    cameraRef.current.position.z = h * 0.75
    cameraRef.current.lookAt(cameraOffset.current.x, 0, cameraOffset.current.y)
  }, [zoomLevel])

  // Drag to pan
  const onMouseDown = e => { isDragging.current = true; lastMouse.current = { x: e.clientX, y: e.clientY } }
  const onMouseMove = e => {
    if (!isDragging.current || !cameraRef.current) return
    const dx = (e.clientX - lastMouse.current.x) * 0.03
    const dz = (e.clientY - lastMouse.current.y) * 0.03
    cameraOffset.current.x -= dx
    cameraOffset.current.y += dz
    cameraRef.current.position.x -= dx
    cameraRef.current.position.z += dz
    cameraRef.current.lookAt(cameraOffset.current.x, 0, cameraOffset.current.y)
    lastMouse.current = { x: e.clientX, y: e.clientY }
  }
  const onMouseUp = () => { isDragging.current = false }

  // Touch support
  const onTouchStart = e => {
    isDragging.current = true
    lastMouse.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }
  const onTouchMove = e => {
    if (!isDragging.current) return
    const dx = (e.touches[0].clientX - lastMouse.current.x) * 0.03
    const dz = (e.touches[0].clientY - lastMouse.current.y) * 0.03
    if (cameraRef.current) {
      cameraOffset.current.x -= dx
      cameraOffset.current.y += dz
      cameraRef.current.position.x -= dx
      cameraRef.current.position.z += dz
      cameraRef.current.lookAt(cameraOffset.current.x, 0, cameraOffset.current.y)
    }
    lastMouse.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }

  return (
    <div className="mapview">
      <canvas
        ref={canvasRef}
        className="mapview-canvas"
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onMouseUp}
      />
      {emergencyActive && (
        <div className="emergency-overlay">
          <span>⛔ EMERGENCY STOP ACTIVE</span>
        </div>
      )}
      <div className="map-compass">
        <svg width="28" height="28" viewBox="0 0 28 28">
          <circle cx="14" cy="14" r="13" stroke="rgba(255,255,255,0.2)" strokeWidth="1" fill="rgba(0,0,0,0.3)"/>
          <text x="14" y="8" textAnchor="middle" dominantBaseline="middle" fill="white" fontSize="7" fontFamily="monospace">N</text>
          <text x="14" y="22" textAnchor="middle" dominantBaseline="middle" fill="rgba(255,255,255,0.5)" fontSize="6" fontFamily="monospace">S</text>
          <text x="6" y="15" textAnchor="middle" dominantBaseline="middle" fill="rgba(255,255,255,0.5)" fontSize="6" fontFamily="monospace">W</text>
          <text x="22" y="15" textAnchor="middle" dominantBaseline="middle" fill="rgba(255,255,255,0.5)" fontSize="6" fontFamily="monospace">E</text>
        </svg>
      </div>
      <div className="map-scale">
        <div className="scale-bar" />
        <span>10m</span>
      </div>
    </div>
  )
}
