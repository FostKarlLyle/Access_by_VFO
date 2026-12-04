'use client'

import { useMemo } from 'react'
import { Mesh, Group, BoxGeometry, MeshStandardMaterial, MeshPhysicalMaterial, PlaneGeometry, CylinderGeometry, RingGeometry, SphereGeometry, DoubleSide, Color, TextureLoader, RepeatWrapping, SRGBColorSpace, Vector3 } from 'three'
import { useFrame } from '@react-three/fiber'
import { Room } from '@types'

interface OfficeEnvironmentProps {
  room: Room
}

export function OfficeEnvironment({ room }: OfficeEnvironmentProps) {
  const textures = useMemo(() => {
    const loader = new TextureLoader()
    
    const floorTexture = loader.load('/textures/floor.jpg')
    floorTexture.wrapS = RepeatWrapping
    floorTexture.wrapT = RepeatWrapping
    floorTexture.repeat.set(20, 20)
    floorTexture.colorSpace = SRGBColorSpace
    
    const wallTexture = loader.load('/textures/wall.jpg')
    wallTexture.wrapS = RepeatWrapping
    wallTexture.wrapT = RepeatWrapping
    wallTexture.repeat.set(10, 5)
    wallTexture.colorSpace = SRGBColorSpace
    
    const ceilingTexture = loader.load('/textures/ceiling.jpg')
    ceilingTexture.wrapS = RepeatWrapping
    ceilingTexture.wrapT = RepeatWrapping
    ceilingTexture.repeat.set(15, 15)
    ceilingTexture.colorSpace = SRGBColorSpace
    
    const glassTexture = loader.load('/textures/glass.jpg')
    glassTexture.colorSpace = SRGBColorSpace
    
    return { floorTexture, wallTexture, ceilingTexture, glassTexture }
  }, [])

  const [width, height, depth] = room.dimensions
  const [rx, ry, rz] = room.rotation
  const [px, py, pz] = room.position

  const materials = useMemo(() => ({
    floor: new MeshStandardMaterial({
      map: textures.floorTexture,
      roughness: 0.3,
      metalness: 0.1,
      color: new Color('#112240'),
    }),
    wall: new MeshStandardMaterial({
      map: textures.wallTexture,
      roughness: 0.7,
      metalness: 0.1,
      color: new Color('#0D1B2A'),
      side: DoubleSide,
    }),
    ceiling: new MeshStandardMaterial({
      map: textures.ceilingTexture,
      roughness: 0.9,
      metalness: 0.0,
      color: new Color('#0A0E17'),
    }),
    glass: new MeshPhysicalMaterial({
      map: textures.glassTexture,
      transmission: 0.9,
      opacity: 0.1,
      thickness: 0.5,
      roughness: 0,
      metalness: 0,
      ior: 1.5,
      transparent: true,
      side: DoubleSide,
      envMapIntensity: 1,
      clearcoat: 1,
      clearcoatRoughness: 0,
    }),
    metal: new MeshStandardMaterial({
      color: new Color('#2A3F5F'),
      roughness: 0.3,
      metalness: 0.8,
    }),
    accent: new MeshStandardMaterial({
      color: new Color('#00D4FF'),
      roughness: 0.2,
      metalness: 0.5,
      emissive: new Color('#00D4FF'),
      emissiveIntensity: 0.3,
    }),
    wood: new MeshStandardMaterial({
      color: new Color('#1B2A3A'),
      roughness: 0.6,
      metalness: 0.1,
    }),
  }), [textures])

  const roomGroup = useMemo(() => {
    const group = new Group()
    group.position.set(px, py, pz)
    group.rotation.set(rx, ry, rz)

    const halfW = width / 2
    const halfD = depth / 2

    // Floor
    const floor = new Mesh(
      new PlaneGeometry(width, depth, 10, 10),
      materials.floor
    )
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    group.add(floor)

    // Ceiling
    const ceiling = new Mesh(
      new PlaneGeometry(width, depth),
      materials.ceiling
    )
    ceiling.position.y = height
    ceiling.rotation.x = Math.PI / 2
    group.add(ceiling)

    // Walls
    const wallThickness = 0.3
    
    // Back wall
    const backWall = new Mesh(
      new BoxGeometry(width, height, wallThickness),
      materials.wall
    )
    backWall.position.set(0, height / 2, -halfD)
    backWall.receiveShadow = true
    backWall.castShadow = true
    group.add(backWall)

    // Front wall (with entrance)
    const frontWallLeft = new Mesh(
      new BoxGeometry(halfW - 3, height, wallThickness),
      materials.wall
    )
    frontWallLeft.position.set(-halfW / 2 - 1.5, height / 2, halfD)
    frontWallLeft.receiveShadow = true
    frontWallLeft.castShadow = true
    group.add(frontWallLeft)

    const frontWallRight = new Mesh(
      new BoxGeometry(halfW - 3, height, wallThickness),
      materials.wall
    )
    frontWallRight.position.set(halfW / 2 + 1.5, height / 2, halfD)
    frontWallRight.receiveShadow = true
    frontWallRight.castShadow = true
    group.add(frontWallRight)

    // Left wall
    const leftWall = new Mesh(
      new BoxGeometry(wallThickness, height, depth),
      materials.wall
    )
    leftWall.position.set(-halfD, height / 2, 0)
    leftWall.receiveShadow = true
    leftWall.castShadow = true
    group.add(leftWall)

    // Right wall
    const rightWall = new Mesh(
      new BoxGeometry(wallThickness, height, depth),
      materials.wall
    )
    rightWall.position.set(halfD, height / 2, 0)
    rightWall.receiveShadow = true
    rightWall.castShadow = true
    group.add(rightWall)

    // Glass partitions for modern look
    if (room.type !== 'SERVER_ROOM') {
      const glassPartition = new Mesh(
        new BoxGeometry(width * 0.8, height * 0.7, 0.1),
        materials.glass
      )
      glassPartition.position.set(0, height * 0.35, -halfD * 0.3)
      group.add(glassPartition)
    }

    // Accent lighting strips
    const createLightStrip = (x: number, y: number, z: number, rotation: number, length: number) => {
      const strip = new Mesh(
        new BoxGeometry(length, 0.1, 0.1),
        materials.accent
      )
      strip.position.set(x, y, z)
      strip.rotation.y = rotation
      return strip
    }

    // Ceiling light strips
    for (let i = -halfW + 2; i < halfW - 2; i += 4) {
      const strip = createLightStrip(i, height - 0.1, 0, 0, 3)
      group.add(strip)
    }

    // Floor accent lines
    for (let i = -halfD + 2; i < halfD - 2; i += 6) {
      const line = new Mesh(
        new BoxGeometry(width * 0.9, 0.02, 0.05),
        materials.accent
      )
      line.position.set(0, 0.02, i)
      group.add(line)
    }

    // Column supports
    const columnPositions = [
      [-halfW + 2, -halfD + 2],
      [halfW - 2, -halfD + 2],
      [-halfW + 2, halfD - 2],
      [halfW - 2, halfD - 2],
    ]

    columnPositions.forEach(([cx, cz]) => {
      const column = new Mesh(
        new CylinderGeometry(0.4, 0.4, height, 8),
        materials.metal
      )
      column.position.set(cx, height / 2, cz)
      column.castShadow = true
      column.receiveShadow = true
      group.add(column)

      // Column base
      const base = new Mesh(
        new CylinderGeometry(0.6, 0.6, 0.3, 8),
        materials.metal
      )
      base.position.set(cx, 0.15, cz)
      group.add(base)

      // Column capital
      const capital = new Mesh(
        new CylinderGeometry(0.6, 0.5, 0.3, 8),
        materials.metal
      )
      capital.position.set(cx, height - 0.15, cz)
      group.add(capital)
    })

    // Room-specific elements
    addRoomSpecificElements(group, room, materials, halfW, halfD, height)

    return group
  }, [room, materials, px, py, pz, rx, ry, rz, width, height, depth])

  return <group ref={roomGroup} />
}

function addRoomSpecificElements(
  group: THREE.Group,
  room: Room,
  materials: ReturnType<typeof OfficeEnvironmentProps>,
  halfW: number,
  halfD: number,
  height: number
) {
  switch (room.type) {
    case 'CEO_OFFICE':
      addCEOOfficeElements(group, materials, halfW, halfD, height)
      break
    case 'TRADING_FLOOR':
      addTradingFloorElements(group, materials, halfW, halfD, height)
      break
    case 'MARKET_ANALYSIS_ROOM':
      addMarketAnalysisElements(group, materials, halfW, halfD, height)
      break
    case 'TECHNICAL_ANALYSIS_ROOM':
      addTechnicalAnalysisElements(group, materials, halfW, halfD, height)
      break
    case 'FUNDAMENTAL_ANALYSIS_ROOM':
      addFundamentalAnalysisElements(group, materials, halfW, halfD, height)
      break
    case 'RISK_MANAGEMENT_ROOM':
      addRiskManagementElements(group, materials, halfW, halfD, height)
      break
    case 'RESEARCH_DEVELOPMENT_ROOM':
      addRnDElements(group, materials, halfW, halfD, height)
      break
    case 'NEWS_MONITORING_ROOM':
      addNewsMonitoringElements(group, materials, halfW, halfD, height)
      break
    case 'MEETING_ROOM':
      addMeetingRoomElements(group, materials, halfW, halfD, height)
      break
    case 'SERVER_ROOM':
      addServerRoomElements(group, materials, halfW, halfD, height)
      break
    case 'LOBBY':
      addLobbyElements(group, materials, halfW, halfD, height)
      break
  }
}

function addCEOOfficeElements(group: THREE.Group, materials: any, halfW: number, halfD: number, height: number) {
  // Executive carpet
  const carpet = new Mesh(
    new PlaneGeometry(width * 0.6, depth * 0.6),
    new MeshStandardMaterial({ color: '#0B1426', roughness: 0.9, metalness: 0 })
  )
  carpet.rotation.x = -Math.PI / 2
  carpet.position.y = 0.01
  group.add(carpet)

  // Bookshelves
  for (let i = -halfW + 1.5; i < halfW - 1.5; i += 3) {
    const shelf = new Mesh(
      new BoxGeometry(2.5, height * 0.8, 0.4),
      materials.wood
    )
    shelf.position.set(i, height * 0.4, -halfD + 0.2)
    shelf.castShadow = true
    group.add(shelf)

    // Books
    for (let j = 0; j < 5; j++) {
      const book = new Mesh(
        new BoxGeometry(0.3, 0.2 + Math.random() * 0.15, 0.03),
        new MeshStandardMaterial({ 
          color: new Color().setHSL(Math.random(), 0.3, 0.2 + Math.random() * 0.2),
          roughness: 0.8 
        })
      )
      book.position.set(i - 1 + Math.random() * 2, 0.5 + j * 0.3, -halfD + 0.25)
      group.add(book)
    }
  }

  // Art pieces
  const art = new Mesh(
    new BoxGeometry(2, 1.5, 0.05),
    new MeshStandardMaterial({ 
      color: '#00D4FF',
      emissive: '#00D4FF',
      emissiveIntensity: 0.2,
      roughness: 0.3 
    })
  )
  art.position.set(0, height * 0.6, -halfD + 0.2)
  group.add(art)
}

function addTradingFloorElements(group: THREE.Group, materials: any, halfW: number, halfD: number, height: number) {
  // Raised floor sections for cable management
  for (let x = -halfW + 1.5; x < halfW - 1.5; x += 3) {
    for (let z = -halfD + 1.5; z < halfD - 1.5; z += 3) {
      const tile = new Mesh(
        new BoxGeometry(2.5, 0.1, 2.5),
        new MeshStandardMaterial({ color: '#1A2A3A', roughness: 0.5, metalness: 0.3 })
      )
      tile.position.set(x, 0.05, z)
      group.add(tile)
    }
  }

  // Overhead cable trays
  for (let x = -halfW + 2; x < halfW - 2; x += 4) {
    const tray = new Mesh(
      new BoxGeometry(0.3, 0.2, depth * 0.9),
      materials.metal
    )
    tray.position.set(x, height - 0.5, 0)
    group.add(tray)
  }
}

function addMarketAnalysisElements(group: THREE.Group, materials: any, halfW: number, halfD: number, height: number) {
  // World map outline on wall
  const mapFrame = new Mesh(
    new BoxGeometry(width * 0.8, height * 0.6, 0.05),
    new MeshStandardMaterial({ 
      color: '#00D4FF',
      wireframe: true,
      transparent: true,
      opacity: 0.3,
    })
  )
  mapFrame.position.set(0, height * 0.55, -halfD + 0.1)
  group.add(mapFrame)

  // Currency symbols floating
  const currencies = ['$', '€', '£', '¥', 'A$', 'C$', 'CHF', 'NZ$']
  currencies.forEach((curr, i) => {
    const symbol = new Mesh(
      new BoxGeometry(0.5, 0.5, 0.05),
      new MeshStandardMaterial({ 
        color: '#00D4FF',
        emissive: '#00D4FF',
        emissiveIntensity: 0.5,
      })
    )
    symbol.position.set(
      -halfW + 2 + (i % 4) * 3,
      height * 0.3 + Math.floor(i / 4) * 2,
      -halfD + 0.5
    )
    group.add(symbol)
  })
}

function addTechnicalAnalysisElements(group: THREE.Group, materials: any, halfW: number, halfD: number, height: number) {
  // Chart grid pattern on walls
  const gridMaterial = new MeshStandardMaterial({
    color: '#00D4FF',
    wireframe: true,
    transparent: true,
    opacity: 0.2,
  })

  for (let i = 0; i < 3; i++) {
    const grid = new Mesh(
      new PlaneGeometry(4, 3),
      gridMaterial
    )
    grid.position.set(-halfW + 3 + i * 5, height * 0.5, -halfD + 0.1)
    group.add(grid)
  }

  // Fibonacci spiral sculpture
  const spiralGroup = new THREE.Group()
  for (let i = 0; i < 20; i++) {
    const angle = i * 0.5
    const radius = 0.1 + i * 0.05
    const x = Math.cos(angle) * radius
    const y = Math.sin(angle) * radius
    const z = i * 0.1
    
    const sphere = new Mesh(
      new SphereGeometry(0.08, 8, 8),
      materials.accent
    )
    sphere.position.set(x, y + height * 0.5, z - halfD + 1)
    spiralGroup.add(sphere)
  }
  group.add(spiralGroup)
}

function addFundamentalAnalysisElements(group: THREE.Group, materials: any, halfW: number, halfD: number, height: number) {
  // Economic indicator displays
  const indicators = ['GDP', 'CPI', 'PMI', 'NFP', 'RATE', 'TRADE']
  indicators.forEach((ind, i) => {
    const display = new Mesh(
      new BoxGeometry(2, 1, 0.1),
      new MeshStandardMaterial({ 
        color: '#0D1B2A',
        roughness: 0.3,
        metalness: 0.2,
      })
    )
    display.position.set(-halfW + 2 + (i % 3) * 4, height * 0.4 + Math.floor(i / 3) * 2, -halfD + 0.15)
    group.add(display)

    // Label
    const labelGeo = new THREE.TextGeometry(ind, {
      font: null as any,
      size: 0.3,
      height: 0.02,
    })
  })

  // Central bank logos area
  const banks = ['FED', 'ECB', 'BOJ', 'BOE', 'RBA', 'BOC', 'SNB', 'RBNZ']
  banks.forEach((bank, i) => {
    const logo = new Mesh(
      new BoxGeometry(1.5, 1, 0.05),
      new MeshStandardMaterial({ 
        color: '#FFD700',
        emissive: '#FFD700',
        emissiveIntensity: 0.2,
      })
    )
    logo.position.set(-halfW + 1.5 + (i % 4) * 3.5, height * 0.7, -halfD + 0.5 - Math.floor(i / 4) * 1.5)
    group.add(logo)
  })
}

function addRiskManagementElements(group: THREE.Group, materials: any, halfW: number, halfD: number, height: number) {
  // Risk meter displays
  for (let i = 0; i < 4; i++) {
    const meter = new Mesh(
      new CylinderGeometry(0.8, 0.8, 0.1, 16, 1, true, 0, Math.PI),
      new MeshStandardMaterial({ 
        color: '#FF4757',
        emissive: '#FF4757',
        emissiveIntensity: 0.3,
        side: DoubleSide,
      })
    )
    meter.position.set(-halfW + 2 + i * 3, height * 0.5, -halfD + 0.5)
    meter.rotation.x = -Math.PI / 2
    group.add(meter)

    // Needle
    const needle = new Mesh(
      new BoxGeometry(0.02, 0.7, 0.02),
      new MeshStandardMaterial({ color: '#FFFFFF' })
    )
    needle.position.set(-halfW + 2 + i * 3, height * 0.5, -halfD + 0.55)
    needle.rotation.z = -Math.PI / 4 + Math.random() * Math.PI / 2
    group.add(needle)
  }

  // Shield icons
  for (let i = 0; i < 6; i++) {
    const shield = new Mesh(
      new BoxGeometry(0.8, 1, 0.1),
      new MeshStandardMaterial({ 
        color: '#00D4FF',
        emissive: '#00D4FF',
        emissiveIntensity: 0.2,
      })
    )
    shield.position.set(
      -halfW + 1.5 + (i % 3) * 3,
      height * 0.2 + Math.floor(i / 3) * 1.5,
      -halfD + 0.5
    )
    group.add(shield)
  }
}

function addRnDElements(group: THREE.Group, materials: any, halfW: number, halfD: number, height: number) {
  // Server racks visual
  for (let i = 0; i < 4; i++) {
    const rack = new Mesh(
      new BoxGeometry(1.2, height * 0.9, 0.8),
      materials.metal
    )
    rack.position.set(halfW - 1.5, height * 0.45, -halfD + 2 + i * 2.5)
    rack.castShadow = true
    group.add(rack)

    // Blinking lights
    for (let j = 0; j < 8; j++) {
      const light = new Mesh(
        new BoxGeometry(0.1, 0.1, 0.05),
        new MeshStandardMaterial({ 
          color: j % 2 === 0 ? '#00D4FF' : '#2ED573',
          emissive: j % 2 === 0 ? '#00D4FF' : '#2ED573',
          emissiveIntensity: 1,
        })
      )
      light.position.set(halfW - 1.5, height * 0.2 + j * 0.25, -halfD + 1.5 + i * 2.5)
      group.add(light)
    }
  }

  // Neural network visualization
  const nnGroup = new THREE.Group()
  const layers = [5, 8, 6, 3]
  layers.forEach((neurons, l) => {
    neurons.forEach((_, n) => {
      const sphere = new Mesh(
        new SphereGeometry(0.08, 8, 8),
        materials.accent
      )
      sphere.position.set(
        -halfW + 2 + l * 3,
        height * 0.3 + (n - neurons / 2) * 0.4,
        -halfD + 3
      )
      nnGroup.add(sphere)
    })
  })
  group.add(nnGroup)
}

function addNewsMonitoringElements(group: THREE.Group, materials: any, halfW: number, halfD: number, height: number) {
  // News ticker display
  const ticker = new Mesh(
    new BoxGeometry(width * 0.9, 1.5, 0.1),
    new MeshStandardMaterial({ 
      color: '#0D1B2A',
      roughness: 0.2,
      metalness: 0.3,
    })
  )
  ticker.position.set(0, height * 0.8, -halfD + 0.1)
  group.add(ticker)

  // News source panels
  const sources = ['REUTERS', 'BLOOMBERG', 'CNBC', 'WSJ', 'FT', 'FOREXLIVE']
  sources.forEach((src, i) => {
    const panel = new Mesh(
      new BoxGeometry(2.5, 2, 0.1),
      new MeshStandardMaterial({ 
        color: '#112240',
        roughness: 0.4,
        metalness: 0.2,
      })
    )
    panel.position.set(-halfW + 2 + (i % 3) * 5, height * 0.4 + Math.floor(i / 3) * 2.5, -halfD + 0.15)
    group.add(panel)
  })

  // Breaking news alert light
  const alertLight = new Mesh(
    new SphereGeometry(0.3, 16, 16),
    new MeshStandardMaterial({ 
      color: '#FF4757',
      emissive: '#FF4757',
      emissiveIntensity: 2,
    })
  )
  alertLight.position.set(0, height * 0.9, -halfD + 1)
  group.add(alertLight)
}

function addMeetingRoomElements(group: THREE.Group, materials: any, halfW: number, halfD: number, height: number) {
  // Conference table base
  const tableBase = new Mesh(
    new CylinderGeometry(0.8, 1.2, 0.5, 16),
    materials.wood
  )
  tableBase.position.set(0, 0.25, 0)
  group.add(tableBase)

  // Chairs around table
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2
    const radius = 3.5
    
    const chair = new Mesh(
      new BoxGeometry(0.6, 1, 0.6),
      materials.wood
    )
    chair.position.set(Math.cos(angle) * radius, 0.5, Math.sin(angle) * radius)
    chair.rotation.y = angle + Math.PI / 2
    group.add(chair)
  }

  // Presentation screen
  const screen = new Mesh(
    new BoxGeometry(width * 0.7, height * 0.5, 0.05),
    new MeshStandardMaterial({ 
      color: '#000000',
      roughness: 0.1,
      metalness: 0.5,
    })
  )
  screen.position.set(0, height * 0.6, -halfD + 0.1)
  group.add(screen)

  // Whiteboard
  const whiteboard = new Mesh(
    new BoxGeometry(width * 0.5, height * 0.5, 0.05),
    new MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.9 })
  )
  whiteboard.position.set(0, height * 0.6, halfD - 0.1)
  group.add(whiteboard)
}

function addServerRoomElements(group: THREE.Group, materials: any, halfW: number, halfD: number, height: number) {
  // Raised floor with perforated tiles
  for (let x = -halfW + 1; x < halfW - 1; x += 2) {
    for (let z = -halfD + 1; z < halfD - 1; z += 2) {
      const tile = new Mesh(
        new BoxGeometry(1.8, 0.3, 1.8),
        new MeshStandardMaterial({ 
          color: '#1A1A2E',
          roughness: 0.4,
          metalness: 0.5,
        })
      )
      tile.position.set(x, 0.15, z)
      group.add(tile)
    }
  }

  // Server racks
  const rackPositions = [
    [-halfW + 1.5, -halfD + 1.5],
    [-halfW + 1.5, halfD - 1.5],
    [halfW - 1.5, -halfD + 1.5],
    [halfW - 1.5, halfD - 1.5],
  ]

  rackPositions.forEach(([rx, rz]) => {
    const rack = new Mesh(
      new BoxGeometry(2, height * 0.95, 1),
      materials.metal
    )
    rack.position.set(rx, height * 0.475, rz)
    rack.castShadow = true
    group.add(rack)

    // Rack units
    for (let u = 0; u < 20; u++) {
      const unit = new Mesh(
        new BoxGeometry(1.8, 0.04, 0.9),
        new MeshStandardMaterial({ color: '#000000', roughness: 0.2 })
      )
      unit.position.set(rx, 0.5 + u * 0.05, rz)
      group.add(unit)

      // Status LEDs
      for (let led = 0; led < 4; led++) {
        const statusLed = new Mesh(
          new BoxGeometry(0.05, 0.05, 0.02),
          new MeshStandardMaterial({ 
            color: Math.random() > 0.3 ? '#00D4FF' : '#FF4757',
            emissive: Math.random() > 0.3 ? '#00D4FF' : '#FF4757',
            emissiveIntensity: 2,
          })
        )
        statusLed.position.set(rx - 0.8 + led * 0.4, 0.5 + u * 0.05, rz + 0.46)
        group.add(statusLed)
      }
    }
  })

  // Cooling pipes
  for (let i = 0; i < 6; i++) {
    const pipe = new Mesh(
      new CylinderGeometry(0.15, 0.15, height * 0.9, 8),
      new MeshStandardMaterial({ color: '#4A5568', roughness: 0.3, metalness: 0.7 })
    )
    pipe.position.set(-halfW + 2 + i * 3, height * 0.45, 0)
    group.add(pipe)
  }
}

function addLobbyElements(group: THREE.Group, materials: any, halfW: number, halfD: number, height: number) {
  // Reception desk
  const desk = new Mesh(
    new BoxGeometry(8, 1.2, 3),
    materials.wood
  )
  desk.position.set(0, 0.6, -halfD + 3)
  desk.castShadow = true
  group.add(desk)

  // Desk front panel
  const deskFront = new Mesh(
    new BoxGeometry(7.5, 1, 0.1),
    new MeshStandardMaterial({ 
      color: '#00D4FF',
      emissive: '#00D4FF',
      emissiveIntensity: 0.3,
      roughness: 0.2,
    })
  )
  deskFront.position.set(0, 0.6, -halfD + 4.5)
  group.add(deskFront)

  // Logo wall
  const logoWall = new Mesh(
    new BoxGeometry(6, 3, 0.1),
    new MeshStandardMaterial({ 
      color: '#00D4FF',
      emissive: '#00D4FF',
      emissiveIntensity: 0.5,
      wireframe: true,
    })
  )
  logoWall.position.set(0, height * 0.4, -halfD + 0.2)
  group.add(logoWall)

  // Seating area
  for (let i = 0; i < 4; i++) {
    const sofa = new Mesh(
      new BoxGeometry(2.5, 0.8, 1.2),
      new MeshStandardMaterial({ color: '#0B1426', roughness: 0.7 })
    )
    sofa.position.set(-halfW + 3 + (i % 2) * (width - 6), 0.4, -halfD + 6 + Math.floor(i / 2) * 3)
    group.add(sofa)

    // Coffee table
    if (i % 2 === 0) {
      const table = new Mesh(
        new BoxGeometry(1.5, 0.4, 1),
        materials.glass
      )
      table.position.set(-halfW + 3 + (i % 2) * (width - 6), 0.2, -halfD + 6.5 + Math.floor(i / 2) * 3)
      group.add(table)
    }
  }

  // Directory board
  const directory = new Mesh(
    new BoxGeometry(3, 4, 0.1),
    new MeshStandardMaterial({ 
      color: '#112240',
      roughness: 0.3,
      metalness: 0.2,
    })
  )
  directory.position.set(-halfW + 1.5, height * 0.4, -halfD + 3)
  group.add(directory)

  // Floor logo
  const floorLogo = new Mesh(
    new RingGeometry(2, 4, 32),
    new MeshStandardMaterial({ 
      color: '#00D4FF',
      emissive: '#00D4FF',
      emissiveIntensity: 0.3,
      side: DoubleSide,
    })
  )
  floorLogo.rotation.x = -Math.PI / 2
  floorLogo.position.y = 0.02
  group.add(floorLogo)
}

import * as THREE from 'three'