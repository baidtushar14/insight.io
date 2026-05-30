**NAME**: Tushar Baid
**Phone no**: 9872678239
**Email**: baidtushar14@gmail.com

# Insight.IO Dashboard — ERIC Robotics

A faithful recreation of the ERIC Robotics Insight.IO dashboard, built with React + Vite + Three.js.

## Preview

The dashboard includes:
- **Top bar** — Mission status (pause/resume), battery level, signal strength, failsafe & system indicators
- **Left sidebar** — Navigation icons + Quick Goal shortcut button
- **3D Map View** — Three.js occupancy grid with walls, restricted zones (red), scatter-plot LiDAR points, animated robot model, pan by drag, zoom via camera feed slider
- **Camera View** — Animated simulated industrial camera feed (bottom-left) with zoom slider
- **Controls panel** (right side):
  - AUTO / MANUAL mode toggle
  - INITIATE button
  - Emergency Stop (double-click confirmation)
  - WASD directional pad (click or keyboard in MANUAL mode)
  - Live telemetry readout (heading, X, Y)

---

## Setup & Running Locally

### Prerequisites
- **Node.js** v18+ (https://nodejs.org)
- **npm** v9+

### 1. Install dependencies

```bash
npm install
```

### 2. Start development server

```bash
npm run dev
```

Open your browser at **http://localhost:3000**

### 3. Production build

```bash
npm run build
npm run preview   # preview the built output
```

The built static files will be in `dist/`. You can serve these with any static server:

```bash
npx serve dist
# or
python3 -m http.server --directory dist 8080
```

---

## Controls

| Action | Input |
|--------|-------|
| Pan map | Click + drag on map |
| Zoom map | Zoom slider (bottom-left) |
| Move robot | W/A/S/D or arrow keys (MANUAL mode only) |
| Pause mission | Pause button in top bar |
| Emergency stop | Double-click the yellow button |
| Switch mode | AUTO / MANUAL toggle (top-right) |
| Initiate mission | INITIATE button (top-right) |

---

## Architecture & Design Decisions

### Tech Stack
- **React 18** — Component-based UI
- **Three.js** — 3D map rendering (occupancy grid, instanced wall meshes, robot model)
- **Vite** — Fast dev server + production bundler
- **Pure CSS** with CSS variables — No UI framework, hand-crafted to match the design

### Component Structure

```
src/
├── App.jsx           # Root state (mode, robot position, battery, keys)
├── components/
│   ├── TopBar        # Mission status, battery, signal indicators
│   ├── Sidebar       # Navigation icons, Quick Goal
│   ├── MapView       # Three.js 3D occupancy grid + robot mesh
│   ├── CameraView    # Canvas-animated simulated camera feed + zoom slider
│   └── Controls      # Mode toggle, Initiate, Emergency Stop, WASD pad, telemetry
```

### Map Rendering
- Occupancy grid generated procedurally (warehouse floor plan)
- Walls rendered as **InstancedMesh** (single draw call for performance)
- Restricted zones as transparent red planes with border lines
- Robot as a compound Three.js group (body + wheels + sensor dome + indicator)
- Camera pans with mouse drag; height (zoom) controlled by slider

### Camera Feed
- Animated canvas simulating an industrial warehouse camera
- Includes perspective floor grid, safety barriers, shelving, overhead lighting, scan line, vignette, and timestamp overlay

### Real Data Integration (Next Steps)
To plug in real data instead of simulated:

**Point Cloud / Map:**
- Replace `generateOccupancyMap()` in `MapView.jsx` with a `.pcd` file loader using [PCL.js](https://pcljs.org/) or Three.js `PCDLoader`
- For live ROS2 data, use [roslibjs](https://github.com/RobotWebTools/roslibjs) subscribing to `/map` (nav_msgs/OccupancyGrid) and `/odom` topics

**Camera Feed:**
- Replace the canvas animation with a `<video>` element pointing to an MJPEG stream or HLS feed
- For ROS2: use `ros2-web-bridge` + `roslibjs` to subscribe to `/camera/image_raw/compressed`

**Robot Position:**
- Subscribe to `/odom` or `/amcl_pose` via roslibjs and update `robotPos` state in real time

---

## Bonus: ROS2 Integration Sketch

```js
import ROSLIB from 'roslib'

const ros = new ROSLIB.Ros({ url: 'ws://localhost:9090' })

const odomTopic = new ROSLIB.Topic({
  ros, name: '/odom', messageType: 'nav_msgs/Odometry'
})

odomTopic.subscribe(msg => {
  const { x, y } = msg.pose.pose.position
  setRobotPos({ x: x / MAP_WIDTH, y: y / MAP_HEIGHT })
})
```

Connect via [rosbridge_suite](https://github.com/RobotWebTools/rosbridge_suite) on port 9090.
