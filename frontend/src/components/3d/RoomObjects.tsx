'use client'

import { useMemo } from 'react'
import { Group, Mesh, BoxGeometry, CylinderGeometry, PlaneGeometry, SphereGeometry, RingGeometry, MeshStandardMaterial, MeshPhysicalMaterial, MeshPhongMaterial, Color, Vector3, TextureLoader, RepeatWrapping, SRGBColorSpace, DoubleSide } from 'three'
import { Room, RoomObject, InteractionType } from '@types'
import { useEmployeeStore } from '@stores/employeeStore'
import { useUIStore } from '@stores/uiStore'

interface RoomObjectsProps {
  room: Room
}

export function RoomObjects({ room }: RoomObjectsProps) {
  const { employees } = useEmployeeStore()
  const { openModal } = useUIStore()

  const objects = useMemo(() => {
    const group = new Group()
    group.name = `room-objects-${room.id}`

    room.objects.forEach(obj => {
      const mesh = createRoomObject(obj, room)
      if (mesh) {
        mesh.name = `object-${obj.id}`
        mesh.userData = { 
          objectId: obj.id, 
          interactionType: obj.interactionType,
          interactable: obj.interactable,
          metadata: obj.metadata,
        }
        group.add(mesh)
      }
    })

    return group
  }, [room])

  const handleInteraction = (object: RoomObject) => {
    if (!object.interactable) return

    switch (object.interactionType) {
      case 'TRADING_TERMINAL':
        openModal('trading-terminal')
        break
      case 'MARKET_MONITOR':
        openModal('market-monitor')
        break
      case 'ANALYSIS_DESK':
        openModal('technical-analysis')
        break
      case 'FUNDAMENTAL_MONITOR':
        openModal('fundamental-analysis')
        break
      case 'RISK_MANAGEMENT_DESK':
        openModal('risk-management')
        break
      case 'NEWS_MONITOR':
        openModal('news-monitor')
        break
      case 'CEO_DESK':
        openModal('ceo-dashboard')
        break
      case 'EMPLOYEE_DESK':
        const employee = employees.find(e => e.id === object.metadata.employeeId)
        if (employee) openModal('employee-profile', employee)
        break
      case 'MEETING_ROOM':
        openModal('meeting-room')
        break
      case 'PORTFOLIO_SCREEN':
        openModal('portfolio')
        break
    }
  }

  return (
    <group>
      {objects.children.map(child => (
        <InteractiveObject
          key={child.name}
          object={child}
          onInteract={handleInteraction}
        />
      ))}
    </group>
  )
}

function createRoomObject(obj: RoomObject, room: Room): THREE.Mesh | THREE.Group | null {
  const [x, y, z] = obj.position
  const [rx, ry, rz] = obj.rotation
  const [sx, sy, sz] = obj.scale

  const materials = getMaterials(obj.type)

  let mesh: THREE.Mesh | THREE.Group

  switch (obj.type) {
    case 'desk':
    case 'trading-desk':
    case 'analysis-desk':
    case 'chart-desk':
    case 'research-desk':
    case 'risk-desk':
    case 'news-desk':
    case 'workstation':
      mesh = createDesk(obj.type, materials)
      break
    case 'chair':
      mesh = createChair(materials)
      break
    case 'monitor':
    case 'monitor-array':
    case 'large-screen':
    case 'video-wall':
    case 'scanner-wall':
    case 'calendar-wall':
    case 'dashboard-wall':
    case 'strategy-wall':
    case 'ticker-wall':
      mesh = createDisplay(obj.type, materials)
      break
    case 'server-rack':
    case 'compute-cluster':
      mesh = createServerRack(obj.type, materials)
      break
    case 'conference-table':
      mesh = createConferenceTable(materials)
      break
    case 'recorder':
      mesh = createRecorder(materials)
      break
    case 'ai-station':
      mesh = createAIStation(materials)
      break
    case 'pattern-recognition-ai':
    case 'sentiment-analyzer':
      mesh = createAIStation(materials)
      break
    case 'logo':
      mesh = createLogo(materials)
      break
    case 'board':
      mesh = createBoard(materials)
      break
    case 'table':
    case 'meeting-table':
      mesh = createTable(materials)
      break
    default:
      mesh = new Mesh(
        new BoxGeometry(1, 1, 1),
        materials.default
      )
  }

  if (mesh) {
    mesh.position.set(x, y, z)
    mesh.rotation.set(rx, ry, rz)
    mesh.scale.set(sx, sy, sz)
    mesh.castShadow = true
    mesh.receiveShadow = true
  }

  return mesh
}

function getMaterials(type: string) {
  const metal = new MeshStandardMaterial({ 
    color: '#2A3F5F', 
    roughness: 0.3, 
    metalness: 0.8 
  })
  
  const darkMetal = new MeshStandardMaterial({ 
    color: '#1A2A3A', 
    roughness: 0.4, 
    metalness: 0.7 
  })

  const glass = new MeshPhysicalMaterial({
    transmission: 0.95,
    opacity: 0.05,
    thickness: 0.5,
    roughness: 0,
    metalness: 0,
    ior: 1.5,
    transparent: true,
    side: DoubleSide,
    envMapIntensity: 1,
    clearcoat: 1,
    clearcoatRoughness: 0,
  })

  const screenGlass = new MeshPhysicalMaterial({
    transmission: 0.1,
    opacity: 0.9,
    thickness: 0.1,
    roughness: 0.1,
    metalness: 0.5,
    color: '#000000',
    transparent: true,
    envMapIntensity: 0.5,
  })

  const accent = new MeshStandardMaterial({
    color: '#00D4FF',
    roughness: 0.2,
    metalness: 0.5,
    emissive: '#00D4FF',
    emissiveIntensity: 0.3,
  })

  const wood = new MeshStandardMaterial({ 
    color: '#1B2A3A', 
    roughness: 0.6, 
    metalness: 0.1 
  })

  const darkWood = new MeshStandardMaterial({ 
    color: '#0B1426', 
    roughness: 0.7, 
    metalness: 0.1 
  })

  const plastic = new MeshStandardMaterial({ 
    color: '#1A1A2E', 
    roughness: 0.4, 
    metalness: 0.1 
  })

  const glowing = (color: string) => new MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 1,
    roughness: 0.2,
    metalness: 0.3,
  })

  return { metal, darkMetal, glass, screenGlass, accent, wood, darkWood, plastic, glowing }
}

function createDesk(type: string, materials: any): THREE.Group {
  const group = new Group()
  const isTrading = type.includes('trading')
  const isAnalysis = type.includes('analysis') || type.includes('chart') || type.includes('research') || type.includes('risk') || type.includes('news')
  const isWorkstation = type === 'workstation'

  // Main desk surface
  const surfaceWidth = isTrading ? 3 : isWorkstation ? 2 : 2.5
  const surfaceDepth = isTrading ? 1.5 : isWorkstation ? 1.2 : 1.3
  
  const surface = new Mesh(
    new BoxGeometry(surfaceWidth, 0.05, surfaceDepth),
    materials.darkWood
  )
  surface.position.y = 0.75
  group.add(surface)

  // Desk legs
  const legPositions = [
    [-surfaceWidth/2 + 0.2, -surfaceDepth/2 + 0.2],
    [surfaceWidth/2 - 0.2, -surfaceDepth/2 + 0.2],
    [-surfaceWidth/2 + 0.2, surfaceDepth/2 - 0.2],
    [surfaceWidth/2 - 0.2, surfaceDepth/2 - 0.2],
  ]

  legPositions.forEach(([lx, lz]) => {
    const leg = new Mesh(
      new BoxGeometry(0.08, 0.75, 0.08),
      materials.metal
    )
    leg.position.set(lx, 0.375, lz)
    group.add(leg)
  })

  // Monitor stands
  const monitorCount = isTrading ? 6 : isWorkstation ? 2 : isAnalysis ? 3 : 2
  const monitorSpacing = surfaceWidth / (monitorCount + 1)

  for (let i = 0; i < monitorCount; i++) {
    const stand = new Mesh(
      new CylinderGeometry(0.04, 0.06, 0.3, 8),
      materials.metal
    )
    stand.position.set(
      -surfaceWidth/2 + monitorSpacing * (i + 1),
      0.9,
      surfaceDepth/2 - 0.15
    )
    group.add(stand)

    // Monitor
    const monitor = new Mesh(
      new BoxGeometry(0.6, 0.35, 0.04),
      materials.screenGlass
    )
    monitor.position.set(
      -surfaceWidth/2 + monitorSpacing * (i + 1),
      1.1,
      surfaceDepth/2 - 0.15
    )
    monitor.rotation.x = -0.15
    group.add(monitor)

    // Monitor bezel
    const bezel = new Mesh(
      new BoxGeometry(0.62, 0.37, 0.05),
      materials.darkMetal
    )
    bezel.position.set(
      -surfaceWidth/2 + monitorSpacing * (i + 1),
      1.1,
      surfaceDepth/2 - 0.17
    )
    bezel.rotation.x = -0.15
    group.add(bezel)

    // Status LED
    const led = new Mesh(
      new SphereGeometry(0.01, 8, 8),
      materials.glowing('#00D4FF')
    )
    led.position.set(
      -surfaceWidth/2 + monitorSpacing * (i + 1) + 0.28,
      1.1,
      surfaceDepth/2 - 0.13
    )
    group.add(led)
  }

  // Keyboard tray
  if (!isTrading) {
    const keyboard = new Mesh(
      new BoxGeometry(0.5, 0.02, 0.2),
      materials.plastic
    )
    keyboard.position.set(0, 0.76, -surfaceDepth/2 + 0.3)
    group.add(keyboard)

    // Mouse
    const mouse = new Mesh(
      new SphereGeometry(0.03, 8, 8),
      materials.plastic
    )
    mouse.position.set(0.3, 0.77, -surfaceDepth/2 + 0.3)
    mouse.scale.set(1, 0.5, 1.5)
    group.add(mouse)
  }

  // Desk accessories
  addDeskAccessories(group, type, materials, surfaceWidth, surfaceDepth)

  return group
}

function addDeskAccessories(group: THREE.Group, type: string, materials: any, width: number, depth: number) {
  // Coffee mug
  const mug = new Mesh(
    new CylinderGeometry(0.04, 0.04, 0.08, 12),
    materials.glowing('#FFD700')
  )
  mug.position.set(width/2 - 0.3, 0.77, -depth/2 + 0.4)
  group.add(mug)

  // Handle
  const handle = new Mesh(
    new CylinderGeometry(0.01, 0.01, 0.04, 8),
    materials.glowing('#FFD700')
  )
  handle.position.set(width/2 - 0.26, 0.79, -depth/2 + 0.4)
  handle.rotation.z = Math.PI / 2
  group.add(handle)

  // Notepad
  const notepad = new Mesh(
    new BoxGeometry(0.15, 0.01, 0.2),
    new MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.9 })
  )
  notepad.position.set(-width/2 + 0.3, 0.76, -depth/2 + 0.3)
  group.add(notepad)

  // Pen
  const pen = new Mesh(
    new CylinderGeometry(0.005, 0.005, 0.12, 8),
    materials.metal
  )
  pen.position.set(-width/2 + 0.3, 0.78, -depth/2 + 0.45)
  group.add(pen)

  // Phone
  if (type !== 'workstation') {
    const phone = new Mesh(
      new BoxGeometry(0.08, 0.02, 0.15),
      materials.plastic
    )
    phone.position.set(width/2 - 0.5, 0.76, depth/2 - 0.2)
    group.add(phone)
  }

  // Headset stand
  const headsetStand = new Mesh(
    new CylinderGeometry(0.03, 0.04, 0.2, 8),
    materials.metal
  )
  headsetStand.position.set(-width/2 + 0.15, 0.85, -depth/2 + 0.15)
  group.add(headsetStand)

  const headphones = new Mesh(
    new BoxGeometry(0.15, 0.02, 0.12),
    materials.plastic
  )
  headphones.position.set(-width/2 + 0.15, 0.95, -depth/2 + 0.15)
  group.add(headphones)
}

function createChair(materials: any): THREE.Group {
  const group = new Group()

  // Seat
  const seat = new Mesh(
    new BoxGeometry(0.55, 0.08, 0.55),
    materials.darkWood
  )
  seat.position.y = 0.45
  group.add(seat)

  // Backrest
  const backrest = new Mesh(
    new BoxGeometry(0.5, 0.5, 0.06),
    materials.darkWood
  )
  backrest.position.set(0, 0.7, 0.22)
  group.add(backrest)

  // Lumbar support
  const lumbar = new Mesh(
    new BoxGeometry(0.4, 0.15, 0.04),
    materials.accent
  )
  lumbar.position.set(0, 0.55, 0.25)
  group.add(lumbar)

  // Base
  const base = new Mesh(
    new CylinderGeometry(0.3, 0.3, 0.05, 16),
    materials.metal
  )
  base.position.y = 0.025
  group.add(base)

  // Gas lift
  const lift = new Mesh(
    new CylinderGeometry(0.04, 0.04, 0.4, 8),
    materials.metal
  )
  lift.position.y = 0.225
  group.add(lift)

  // Wheels
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2
    const wheel = new Mesh(
      new CylinderGeometry(0.05, 0.05, 0.03, 8),
      materials.plastic
    )
    wheel.position.set(Math.cos(angle) * 0.25, 0.015, Math.sin(angle) * 0.25)
    wheel.rotation.z = Math.PI / 2
    group.add(wheel)
  }

  // Armrests
  for (const side of [-1, 1]) {
    const armrest = new Mesh(
      new BoxGeometry(0.06, 0.25, 0.4),
      materials.darkWood
    )
    armrest.position.set(side * 0.28, 0.55, -0.05)
    group.add(armrest)
  }

  return group
}

function createDisplay(type: string, materials: any): THREE.Group {
  const group = new Group()
  
  const isWall = type.includes('wall')
  const isArray = type === 'monitor-array'
  const isLarge = type === 'large-screen' || type === 'video-wall'

  let width, height, depth, screenCount = 1

  if (isWall) {
    width = 8
    height = 4.5
    depth = 0.1
  } else if (isLarge) {
    width = 4
    height = 2.5
    depth = 0.08
  } else if (isArray) {
    width = 2.5
    height = 1.5
    depth = 0.06
    screenCount = 4
  } else {
    width = 1.2
    height = 0.7
    depth = 0.05
  }

  if (screenCount > 1) {
    // Multi-monitor array
    const cols = Math.ceil(Math.sqrt(screenCount))
    const rows = Math.ceil(screenCount / cols)
    const screenW = width / cols
    const screenH = height / rows

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const index = r * cols + c
        if (index >= screenCount) continue

        const screen = createSingleScreen(screenW, screenH, depth, materials)
        screen.position.set(
          -width/2 + screenW/2 + c * screenW,
          -height/2 + screenH/2 + r * screenH,
          0
        )
        group.add(screen)
      }
    }

    // Bezel frame
    const frame = new Mesh(
      new BoxGeometry(width + 0.1, height + 0.1, depth + 0.02),
      materials.darkMetal
    )
    frame.position.z = -depth/2 - 0.01
    group.add(frame)
  } else {
    const screen = createSingleScreen(width, height, depth, materials)
    group.add(screen)
  }

  // Stand or mount
  if (!isWall) {
    const stand = new Mesh(
      new BoxGeometry(0.3, 0.05, 0.3),
      materials.metal
    )
    stand.position.set(0, -height/2 - 0.025, depth/2)
    group.add(stand)

    const neck = new Mesh(
      new CylinderGeometry(0.04, 0.04, 0.15, 8),
      materials.metal
    )
    neck.position.set(0, -height/2 + 0.075, depth/2)
    group.add(neck)
  }

  return group
}

function createSingleScreen(w: number, h: number, d: number, materials: any): THREE.Mesh {
  const screen = new Mesh(
    new BoxGeometry(w, h, d),
    materials.screenGlass
  )
  
  // Add screen content simulation (grid lines)
  const content = new Mesh(
    new PlaneGeometry(w * 0.95, h * 0.95),
    new MeshStandardMaterial({
      color: '#0D1B2A',
      transparent: true,
      opacity: 0.8,
      side: DoubleSide,
    })
  )
  content.position.z = d/2 + 0.001
  screen.add(content)

  // Grid overlay
  const gridMaterial = new MeshStandardMaterial({
    color: '#00D4FF',
    transparent: true,
    opacity: 0.1,
    wireframe: true,
  })
  const grid = new Mesh(
    new PlaneGeometry(w * 0.9, h * 0.9, 10, 10),
    gridMaterial
  )
  grid.position.z = d/2 + 0.002
  screen.add(grid)

  return screen
}

function createServerRack(type: string, materials: any): THREE.Group {
  const group = new Group()
  const isCompute = type === 'compute-cluster'

  const rack = new Mesh(
    new BoxGeometry(isCompute ? 1.5 : 1.2, 5.5, isCompute ? 1.2 : 1),
    materials.darkMetal
  )
  rack.position.y = 2.75
  group.add(rack)

  // Rack units
  for (let u = 0; u < 22; u++) {
    const unitHeight = 0.25
    const unit = new Mesh(
      new BoxGeometry(isCompute ? 1.3 : 1.1, unitHeight - 0.01, isCompute ? 1.1 : 0.9),
      new MeshStandardMaterial({ color: '#000000', roughness: 0.2 })
    )
    unit.position.set(0, 0.5 + u * unitHeight, 0)
    group.add(unit)

    // Front panel details
    const panel = new Mesh(
      new BoxGeometry(isCompute ? 1.25 : 1.05, unitHeight - 0.02, 0.02),
      materials.metal
    )
    panel.position.set(0, 0.5 + u * unitHeight, isCompute ? 0.56 : 0.46)
    group.add(panel)

    // Status LEDs
    for (let led = 0; led < (isCompute ? 6 : 4); led++) {
      const statusLed = new Mesh(
        new BoxGeometry(0.04, 0.04, 0.01),
        materials.glowing(Math.random() > 0.2 ? '#00D4FF' : '#FF4757')
      )
      statusLed.position.set(
        -(isCompute ? 0.5 : 0.4) + led * (isCompute ? 0.2 : 0.25),
        0.5 + u * unitHeight,
        isCompute ? 0.57 : 0.47
      )
      group.add(statusLed)
    }

    // Handles
    if (u % 4 === 0) {
      for (const side of [-1, 1]) {
        const handle = new Mesh(
          new CylinderGeometry(0.01, 0.01, 0.08, 8),
          materials.metal
        )
        handle.position.set(side * (isCompute ? 0.65 : 0.55), 0.5 + u * unitHeight, isCompute ? 0.56 : 0.46)
        handle.rotation.z = Math.PI / 2
        group.add(handle)
      }
    }
  }

  // Top exhaust fans
  for (let i = 0; i < (isCompute ? 4 : 2); i++) {
    const fan = new Mesh(
      new CylinderGeometry(0.12, 0.12, 0.05, 16),
      materials.plastic
    )
    fan.position.set(
      - (isCompute ? 0.45 : 0.3) + i * (isCompute ? 0.3 : 0.6),
      5.55,
      0
    )
    fan.rotation.x = Math.PI / 2
    group.add(fan)

    // Fan blades
    const blades = new Mesh(
      new BoxGeometry(0.2, 0.01, 0.02),
      materials.plastic
    )
    blades.position.copy(fan.position)
    blades.rotation.x = Math.PI / 2
    group.add(blades)
  }

  // Cable management
  for (let i = 0; i < 8; i++) {
    const cable = new Mesh(
      new CylinderGeometry(0.015, 0.015, 6, 8),
      new MeshStandardMaterial({ color: '#1A1A2E', roughness: 0.5 })
    )
    cable.position.set(
      - (isCompute ? 0.55 : 0.5) + i * (isCompute ? 0.15 : 0.12),
      3,
      isCompute ? 0.65 : 0.55
    )
    group.add(cable)
  }

  return group
}

function createConferenceTable(materials: any): THREE.Group {
  const group = new Group()

  // Table top
  const top = new Mesh(
    new BoxGeometry(4, 0.08, 2.5),
    new MeshPhysicalMaterial({
      color: '#0B1426',
      roughness: 0.1,
      metalness: 0.2,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
    })
  )
  top.position.y = 0.75
  group.add(top)

  // Center piece - holographic projector
  const projector = new Mesh(
    new CylinderGeometry(0.15, 0.15, 0.1, 16),
    materials.accent
  )
  projector.position.y = 0.8
  group.add(projector)

  // Projector beam (visual)
  const beam = new Mesh(
    new CylinderGeometry(0.3, 0.1, 2, 16),
    new MeshStandardMaterial({
      color: '#00D4FF',
      transparent: true,
      opacity: 0.1,
      emissive: '#00D4FF',
      emissiveIntensity: 0.5,
    })
  )
  beam.position.y = 1.8
  beam.rotation.x = Math.PI / 2
  group.add(beam)

  // Cable management trays
  for (let i = 0; i < 3; i++) {
    const tray = new Mesh(
      new BoxGeometry(3.5, 0.05, 0.3),
      materials.darkMetal
    )
    tray.position.set(0, 0.7, -1 + i * 1)
    group.add(tray)
  }

  // Legs
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      const leg = new Mesh(
        new BoxGeometry(0.15, 0.75, 0.15),
        materials.metal
      )
      leg.position.set(x * 1.8, 0.375, z * 1.1)
      group.add(leg)
    }
  }

  return group
}

function createRecorder(materials: any): THREE.Mesh {
  return new Mesh(
    new CylinderGeometry(0.08, 0.08, 0.15, 16),
    materials.glowing('#FF4757')
  )
}

function createAIStation(materials: any): THREE.Group {
  const group = new Group()

  // Main unit
  const unit = new Mesh(
    new BoxGeometry(0.5, 0.6, 0.5),
    materials.darkMetal
  )
  unit.position.y = 0.3
  group.add(unit)

  // Glowing core
  const core = new Mesh(
    new SphereGeometry(0.15, 16, 16),
    materials.glowing('#00D4FF')
  )
  core.position.y = 0.6
  group.add(core)

  // Orbiting rings
  for (let i = 0; i < 3; i++) {
    const ring = new Mesh(
      new RingGeometry(0.25 + i * 0.1, 0.27 + i * 0.1, 32),
      new MeshStandardMaterial({
        color: '#00D4FF',
        emissive: '#00D4FF',
        emissiveIntensity: 0.5,
        transparent: true,
        opacity: 0.3,
        side: DoubleSide,
      })
    )
    ring.position.y = 0.6
    ring.rotation.x = Math.PI / 2
    ring.rotation.z = i * Math.PI / 6
    ring.userData = { rotationSpeed: 0.5 + i * 0.3, axis: new THREE.Vector3(
      Math.sin(i), Math.cos(i), Math.sin(i * 2)
    ).normalize() }
    group.add(ring)
  }

  // Data streams
  for (let i = 0; i < 8; i++) {
    const stream = new Mesh(
      new CylinderGeometry(0.005, 0.005, 0.5, 4),
      materials.glowing('#00D4FF')
    )
    const angle = (i / 8) * Math.PI * 2
    stream.position.set(
      Math.cos(angle) * 0.2,
      0.6,
      Math.sin(angle) * 0.2
    )
    stream.lookAt(0, 0.6, 0)
    stream.rotateX(Math.PI / 2)
    stream.userData = { angle, speed: 1 + Math.random() }
    group.add(stream)
  }

  return group
}

function createLogo(materials: any): THREE.Mesh {
  const logo = new Mesh(
    new BoxGeometry(4, 2, 0.1),
    new MeshPhysicalMaterial({
      color: '#00D4FF',
      emissive: '#00D4FF',
      emissiveIntensity: 0.8,
      transmission: 0.3,
      transparent: true,
      roughness: 0.1,
      metalness: 0.5,
    })
  )
  return logo
}

function createBoard(materials: any): THREE.Mesh {
  return new Mesh(
    new BoxGeometry(2, 3, 0.1),
    new MeshStandardMaterial({
      color: '#112240',
      roughness: 0.3,
      metalness: 0.2,
    })
  )
}

function createTable(materials: any): THREE.Group {
  const group = new Group()

  const top = new Mesh(
    new BoxGeometry(2.5, 0.05, 1.5),
    materials.darkWood
  )
  top.position.y = 0.75
  group.add(top)

  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      const leg = new Mesh(
        new BoxGeometry(0.08, 0.75, 0.08),
        materials.metal
      )
      leg.position.set(x * 1.1, 0.375, z * 0.6)
      group.add(leg)
    }
  }

  return group
}

import * as THREE from 'three'