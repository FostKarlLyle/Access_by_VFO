'use client'

import { useMemo } from 'react'
import { Group, Mesh, PlaneGeometry, RingGeometry, MeshBasicMaterial, MeshStandardMaterial, Color, Vector3, DoubleSide } from 'three'
import { Room, RoomType } from '@types'
import { ROOMS, MARKET_SESSIONS } from '@constants'
import { useOfficeStore } from '@stores/officeStore'
import { useUIStore } from '@stores/uiStore'

interface NavigationSystemProps {
  currentRoom: Room
  rooms: Room[]
}

export function NavigationSystem({ currentRoom, rooms }: NavigationSystemProps) {
  const { goToRoom, goBack, previousRoom, cameraTransition } = useOfficeStore()
  const { setRightPanelContent } = useUIStore()

  const navigableRooms = useMemo(() => 
    rooms.filter(r => r.id !== currentRoom.id)
  , [rooms, currentRoom.id])

  const roomConnections = useMemo(() => {
    const connections: Record<string, string[]> = {
      'lobby': ['ceo-office', 'trading-floor', 'market-analysis-room', 'news-monitoring-room', 'meeting-room'],
      'ceo-office': ['lobby', 'meeting-room'],
      'trading-floor': ['lobby', 'risk-management-room', 'news-monitoring-room'],
      'market-analysis-room': ['lobby', 'technical-analysis-room', 'fundamental-analysis-room'],
      'technical-analysis-room': ['market-analysis-room', 'research-development-room'],
      'fundamental-analysis-room': ['market-analysis-room', 'news-monitoring-room'],
      'risk-management-room': ['trading-floor', 'research-development-room'],
      'research-development-room': ['technical-analysis-room', 'risk-management-room', 'server-room'],
      'news-monitoring-room': ['lobby', 'trading-floor', 'fundamental-analysis-room'],
      'meeting-room': ['lobby', 'ceo-office'],
      'server-room': ['research-development-room'],
    }
    return connections[currentRoom.id] || []
  }, [currentRoom.id])

  const handleRoomClick = (roomId: string) => {
    goToRoom(roomId)
    setRightPanelContent(null)
  }

  const handleBackClick = () => {
    goBack()
  }

  return (
    <group name="navigation-system">
      {/* Minimap */}
      <Minimap 
        currentRoom={currentRoom} 
        rooms={rooms} 
        connections={roomConnections}
        onRoomClick={handleRoomClick}
      />

      {/* Room transition portals */}
      {roomConnections.map(roomId => {
        const room = rooms.find(r => r.id === roomId)
        if (!room) return null
        return (
          <PortalMarker
            key={roomId}
            room={room}
            currentRoom={currentRoom}
            onClick={() => handleRoomClick(roomId)}
          />
        )
      })}

      {/* Back button */}
      {previousRoom && !cameraTransition && (
        <BackButton onClick={handleBackClick} />
      )}

      {/* Floor navigation arrows */}
      <FloorArrows 
        currentRoom={currentRoom} 
        connections={roomConnections}
        rooms={rooms}
        onRoomClick={handleRoomClick}
      />
    </group>
  )
}

function Minimap({ 
  currentRoom, 
  rooms, 
  connections, 
  onRoomClick 
}: { 
  currentRoom: Room
  rooms: Room[]
  connections: string[]
  onRoomClick: (roomId: string) => void
}) {
  const mapSize = 15
  const scale = mapSize / 100

  return (
    <group name="minimap" position={[-20, 10, -20]} rotation={[-Math.PI / 2, 0, 0]}>
      {/* Background */}
      <Mesh>
        <PlaneGeometry args={[mapSize, mapSize]} />
        <MeshBasicMaterial 
          color="#0A0E17" 
          transparent 
          opacity={0.8}
          side={DoubleSide}
        />
      </Mesh>

      {/* Grid */}
      <Mesh>
        <PlaneGeometry args={[mapSize, mapSize, 20, 20]} />
        <MeshBasicMaterial 
          color="#00D4FF" 
          transparent 
          opacity={0.05}
          wireframe
          side={DoubleSide}
        />
      </Mesh>

      {/* Rooms */}
      {rooms.map(room => {
        const isConnected = connections.includes(room.id)
        const isCurrent = room.id === currentRoom.id
        const [wx, , wz] = room.position
        const [, , wd] = room.dimensions

        return (
          <group key={room.id} position={[wx * scale, 0, wz * scale]}>
            <Mesh
              onClick={() => !isCurrent && onRoomClick(room.id)}
              onPointerOver={(e) => e.object.material.opacity = 0.8}
              onPointerOut={(e) => e.object.material.opacity = isCurrent ? 1 : (isConnected ? 0.6 : 0.3)}
            >
              <PlaneGeometry args={[wd * scale * 0.8, wd * scale * 0.8]} />
              <MeshBasicMaterial
                color={isCurrent ? '#00D4FF' : isConnected ? '#2ED573' : '#8892B0'}
                transparent
                opacity={isCurrent ? 1 : isConnected ? 0.6 : 0.3}
                side={DoubleSide}
              />
            </Mesh>

            {/* Room label */}
            <Mesh>
              <RingGeometry args={[0.3, 0.4, 16]} />
              <MeshBasicMaterial color="#00D4FF" side={DoubleSide} />
            </Mesh>
          </group>
        )
      })}

      {/* Connections lines */}
      {connections.map(roomId => {
        const room = rooms.find(r => r.id === roomId)
        if (!room) return null
        const [cx, , cz] = currentRoom.position
        const [tx, , tz] = room.position

        return (
          <Mesh key={roomId}>
            <PlaneGeometry args={[0.1, Math.sqrt((tx - cx) ** 2 + (tz - cz) ** 2) * scale]} />
            <MeshBasicMaterial color="#00D4FF" transparent opacity={0.5} side={DoubleSide} />
          </Mesh>
        )
      })}
    </group>
  )
}

function PortalMarker({ 
  room, 
  currentRoom, 
  onClick 
}: { 
  room: Room
  currentRoom: Room
  onClick: () => void
}) {
  const [cx, cy, cz] = currentRoom.position
  const [tx, ty, tz] = room.position
  
  // Calculate direction vector
  const dx = tx - cx
  const dz = tz - cz
  const distance = Math.sqrt(dx * dx + dz * dz)
  const unitX = dx / distance
  const unitZ = dz / distance
  
  // Place portal at doorway
  const portalDistance = Math.min(distance * 0.5, 8)
  const px = cx + unitX * portalDistance
  const pz = cz + unitZ * portalDistance

  const roomColors: Record<RoomType, string> = {
    LOBBY: '#FFFFFF',
    CEO_OFFICE: '#FFD700',
    TRADING_FLOOR: '#00D4FF',
    MARKET_ANALYSIS_ROOM: '#2ED573',
    FUNDAMENTAL_ANALYSIS_ROOM: '#FF6B6B',
    TECHNICAL_ANALYSIS_ROOM: '#A855F7',
    RISK_MANAGEMENT_ROOM: '#FF4757',
    RESEARCH_DEVELOPMENT_ROOM: '#00CED1',
    NEWS_MONITORING_ROOM: '#FFA502',
    MEETING_ROOM: '#FFFFFF',
    SERVER_ROOM: '#8892B0',
  }

  const color = roomColors[room.type] || '#00D4FF'

  return (
    <group 
      name={`portal-${room.id}`}
      position={[px, 0, pz]}
      onClick={onClick}
      onPointerOver={(e) => { e.object.scale.setScalar(1.2); e.object.material.opacity = 0.8 }}
      onPointerOut={(e) => { e.object.scale.setScalar(1); e.object.material.opacity = 0.5 }}
    >
      {/* Portal ring */}
      <Mesh>
        <RingGeometry args={[1.5, 2, 32]} />
        <MeshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1}
          transparent
          opacity={0.5}
          side={DoubleSide}
        />
      </Mesh>

      {/* Inner glow */}
      <Mesh>
        <RingGeometry args={[0.5, 1.5, 32]} />
        <MeshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={2}
          transparent
          opacity={0.3}
          side={DoubleSide}
        />
      </Mesh>

      {/* Particles */}
      <PortalParticles color={color} count={20} />

      {/* Room name label */}
      <Mesh position={[0, 3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <PlaneGeometry args={[4, 1]} />
        <MeshBasicMaterial
          color="#0A0E17"
          transparent
          opacity={0.9}
          side={DoubleSide}
        />
      </Mesh>
    </group>
  )
}

function PortalParticles({ color, count }: { color: string; count: number }) {
  const particles = useMemo(() => {
    const group = new Group()
    for (let i = 0; i < count; i++) {
      const particle = new Mesh(
        new RingGeometry(0.02, 0.05, 6),
        new MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 2,
          transparent: true,
          opacity: 0.8,
          side: DoubleSide,
        })
      )
      const angle = (i / count) * Math.PI * 2
      const radius = 1 + Math.random() * 1
      particle.position.set(
        Math.cos(angle) * radius,
        Math.random() * 2,
        Math.sin(angle) * radius
      )
      particle.userData = { 
        baseAngle: angle, 
        baseRadius: radius, 
        speed: 0.5 + Math.random() * 0.5,
        verticalSpeed: 0.5 + Math.random(),
        verticalOffset: Math.random() * Math.PI * 2,
      }
      group.add(particle)
    }
    return group
  }, [color, count])

  // Animate particles
  // This would need useFrame but we can't use hooks here
  // In practice, this would be a separate component with useFrame

  return <primitive object={particles} />
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <group name="back-button" position={[-20, 2, 20]}>
      <Mesh
        onClick={onClick}
        onPointerOver={(e) => e.object.scale.setScalar(1.1)}
        onPointerOut={(e) => e.object.scale.setScalar(1)}
      >
        <RingGeometry args={[0.5, 1, 32]} />
        <MeshStandardMaterial
          color="#FFD700"
          emissive="#FFD700"
          emissiveIntensity={1}
          transparent
          opacity={0.8}
          side={DoubleSide}
        />
      </Mesh>

      <Mesh position={[0, 0, 0.1]}>
        <PlaneGeometry args={[0.6, 0.6]} />
        <MeshBasicMaterial color="#0A0E17" side={DoubleSide} />
      </Mesh>
    </group>
  )
}

function FloorArrows({ 
  currentRoom, 
  connections, 
  rooms, 
  onRoomClick 
}: { 
  currentRoom: Room
  connections: string[]
  rooms: Room[]
  onRoomClick: (roomId: string) => void
}) {
  return (
    <group name="floor-arrows">
      {connections.map(roomId => {
        const room = rooms.find(r => r.id === roomId)
        if (!room) return null

        const [cx, , cz] = currentRoom.position
        const [tx, , tz] = room.position
        const dx = tx - cx
        const dz = tz - cz
        const angle = Math.atan2(dz, dx)
        const distance = Math.sqrt(dx * dx + dz * dz)
        const steps = Math.floor(distance / 3)

        return (
          <group key={roomId}>
            {Array.from({ length: steps }).map((_, i) => {
              const stepDist = (i + 1) * 3
              const px = cx + Math.cos(angle) * stepDist
              const pz = cz + Math.sin(angle) * stepDist

              return (
                <FloorArrow 
                  key={i} 
                  position={[px, 0.05, pz]} 
                  rotation={[0, angle + Math.PI / 2, 0]}
                  color={getRoomColor(room.type)}
                />
              )
            })}
          </group>
        )
      })}
    </group>
  )
}

function FloorArrow({ position, rotation, color }: { position: [number, number, number]; rotation: [number, number, number]; color: string }) {
  return (
    <group position={position} rotation={rotation}>
      <Mesh>
        <PlaneGeometry args={[0.5, 1.5]} />
        <MeshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.5}
          transparent
          opacity={0.7}
          side={DoubleSide}
        />
      </Mesh>
    </group>
  )
}

function getRoomColor(type: RoomType): string {
  const colors: Record<RoomType, string> = {
    LOBBY: '#FFFFFF',
    CEO_OFFICE: '#FFD700',
    TRADING_FLOOR: '#00D4FF',
    MARKET_ANALYSIS_ROOM: '#2ED573',
    FUNDAMENTAL_ANALYSIS_ROOM: '#FF6B6B',
    TECHNICAL_ANALYSIS_ROOM: '#A855F7',
    RISK_MANAGEMENT_ROOM: '#FF4757',
    RESEARCH_DEVELOPMENT_ROOM: '#00CED1',
    NEWS_MONITORING_ROOM: '#FFA502',
    MEETING_ROOM: '#FFFFFF',
    SERVER_ROOM: '#8892B0',
  }
  return colors[type] || '#00D4FF'
}

import { useMemo } from 'react'
import * as THREE from 'three'