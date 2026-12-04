'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { 
  OrbitControls, 
  Environment, 
  Effects, 
  Bloom,
  Html,
  ContactShadows,
  Stage,
} from '@react-three/drei'
import { useMemo, useRef, useEffect, Suspense } from 'react'
import * as THREE from 'three'
import { OfficeEnvironment } from './OfficeEnvironment'
import { EmployeeCharacters } from './EmployeeCharacters'
import { RoomObjects } from './RoomObjects'
import { NavigationSystem } from './NavigationSystem'
import { useOfficeStore } from '@stores/officeStore'
import { useEmployeeStore } from '@stores/employeeStore'
import { ROOMS } from '@constants'
import type { Room } from '@types'

interface OfficeCanvasProps {
  quality?: 'LOW' | 'MEDIUM' | 'HIGH'
}

export function OfficeCanvas({ quality = 'HIGH' }: OfficeCanvasProps) {
  const { currentRoom, cameraTransition, graphicsQuality } = useOfficeStore()
  const { employees } = useEmployeeStore()
  
  const targetRoom = currentRoom || ROOMS[0]
  const cameraPosition = useMemo(() => targetRoom.cameraPosition, [targetRoom.cameraPosition])
  const cameraTarget = useMemo(() => targetRoom.cameraTarget, [targetRoom.cameraTarget])
  
  const transitionRef = useRef(0)
  const startPosition = useRef<[number, number, number]>(cameraPosition)
  const startTarget = useRef<[number, number, number]>(cameraTarget)

  useFrame((state, delta) => {
    if (cameraTransition) {
      transitionRef.current = Math.min(transitionRef.current + delta * 2, 1)
      const eased = smoothStep(0, 1, transitionRef.current)
      
      state.camera.position.lerpVectors(
        new THREE.Vector3(...startPosition.current),
        new THREE.Vector3(...cameraPosition),
        eased
      )
      
      state.camera.lookAt(
        new THREE.Vector3(...cameraTarget).lerp(
          new THREE.Vector3(...startTarget.current),
          1 - eased
        )
      )
      
      if (transitionRef.current >= 1) {
        transitionRef.current = 0
        startPosition.current = cameraPosition
        startTarget.current = cameraTarget
        useOfficeStore.getState().setCameraTransition(false)
      }
    }
  })

  useEffect(() => {
    if (cameraTransition) {
      transitionRef.current = 0
      startPosition.current = useThree().camera.position.toArray() as [number, number, number]
      startTarget.current = useThree().camera.lookAt(new THREE.Vector3()).toArray() as [number, number, number]
    }
  }, [cameraTransition])

  const getQualitySettings = () => {
    switch (quality) {
      case 'LOW':
        return {
          shadows: false,
          antialias: false,
          pixelRatio: 1,
          toneMapping: THREE.NoToneMapping,
          postProcessing: false,
        }
      case 'MEDIUM':
        return {
          shadows: true,
          antialias: true,
          pixelRatio: Math.min(window.devicePixelRatio, 1.5),
          toneMapping: THREE.ACESFilmicToneMapping,
          postProcessing: true,
        }
      case 'HIGH':
      default:
        return {
          shadows: true,
          antialias: true,
          pixelRatio: window.devicePixelRatio,
          toneMapping: THREE.ACESFilmicToneMapping,
          postProcessing: true,
        }
    }
  }

  const settings = getQualitySettings()

  return (
    <Canvas
      camera={{ position: cameraPosition, fov: 50 }}
      shadows={settings.shadows}
      antialias={settings.antialias}
      pixelRatio={settings.pixelRatio}
      toneMapping={settings.toneMapping}
      style={{ width: '100%', height: '100%', outline: 'none' }}
      onCreated={({ gl }) => {
        gl.toneMappingExposure = 1.2
        gl.shadowMap.type = THREE.PCFSoftShadowMap
      }}
    >
      <Suspense fallback={<LoadingScene />}>
        <Environment
          preset="city"
          background={false}
          ground={false}
        />
        
        <Stage
          contactShadow={{ opacity: 0.3, scale: 50, blur: 2 }}
          environment="city"
          intensity={1}
        >
          <OfficeEnvironment room={targetRoom} />
          <RoomObjects room={targetRoom} />
          <EmployeeCharacters employees={employees.filter(e => e.roomId === targetRoom.id)} />
        </Stage>

        <NavigationSystem currentRoom={targetRoom} rooms={ROOMS} />
      </Suspense>

      {settings.postProcessing && (
        <Effects multisampling={8} renderPriority={1}>
          <Bloom
            intensity={0.15}
            luminanceThreshold={0.8}
            luminanceSmoothing={0.5}
            mipmapBlur
          />
        </Effects>
      )}

      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={5}
        maxDistance={50}
        minPolarAngle={0.1}
        maxPolarAngle={Math.PI / 2 - 0.05}
        target={cameraTarget}
        makeDefault
      />

      <Html
        wrapperClass="office-html-overlay"
        prepend
        transform
        sprite
        distanceFactor={10}
      >
        {employees
          .filter(e => e.roomId === targetRoom.id)
          .map(employee => (
            <EmployeeLabel 
              key={employee.id} 
              employee={employee}
              position={employee.position}
            />
          ))}
      </Html>
    </Canvas>
  )
}

function LoadingScene() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-vfo-black">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-vfo-cyan/30 border-t-vfo-cyan rounded-full animate-spin mx-auto mb-4" />
        <p className="text-vfo-cyan font-mono text-lg">Loading VFO Office...</p>
        <p className="text-vfo-gray mt-2 text-sm">Initializing 3D environment</p>
      </div>
    </div>
  )
}

interface EmployeeLabelProps {
  employee: {
    id: string
    name: string
    role: string
    status: string
    position: [number, number, number]
  }
  position: [number, number, number]
}

function EmployeeLabel({ employee, position }: EmployeeLabelProps) {
  const { camera } = useThree()
  const [screenPos, setScreenPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const [visible, setVisible] = useState(true)

  useFrame(() => {
    const vector = new THREE.Vector3(...position).clone()
    vector.y += 2.5
    vector.project(camera)
    
    const x = (vector.x * 0.5 + 0.5) * window.innerWidth
    const y = (-vector.y * 0.5 + 0.5) * window.innerHeight
    
    setScreenPos({ x, y })
    
    const distance = camera.position.distanceTo(new THREE.Vector3(...position))
    setVisible(distance < 30)
  })

  if (!visible) return null

  const statusColors: Record<string, string> = {
    IDLE: '#8892B0',
    WORKING: '#00D4FF',
    ANALYZING: '#2ED573',
    RESEARCHING: '#A855F7',
    REPORTING: '#FFD700',
    IN_MEETING: '#FF6B6B',
    OFFLINE: '#4A5568',
  }

  return (
    <div
      className="pointer-events-none"
      style={{ 
        transform: `translate(${screenPos.x}px, ${screenPos.y}px) translate(-50%, -100%)`,
        pointerEvents: 'none',
      }}
    >
      <div className="flex items-center gap-2 px-3 py-1.5 bg-vfo-navy/90 backdrop-blur-sm border border-vfo-cyan/20 rounded-lg shadow-lg min-w-[160px]">
        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: statusColors[employee.status] || '#8892B0' }} />
        <div className="text-left">
          <p className="text-vfo-white text-xs font-medium">{employee.name}</p>
          <p className="text-vfo-cyan text-xs opacity-80">{employee.role}</p>
        </div>
      </div>
    </div>
  )
}

import { useState } from 'react'

function smoothStep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}