'use client'

import { useMemo, useRef, useEffect } from 'react'
import { Group, Mesh, BoxGeometry, SphereGeometry, CylinderGeometry, ConeGeometry, MeshStandardMaterial, MeshPhongMaterial, AnimationMixer, Clock, Vector3, Quaternion, Color, SkinnedMesh, Bone, Skeleton, BufferGeometry, BufferAttribute, AnimationClip } from 'three'
import { useFrame } from '@react-three/fiber'
import { Employee, AnimationState } from '@types'
import { EMPLOYEE_ROLES } from '@constants'

interface EmployeeCharactersProps {
  employees: Employee[]
}

export function EmployeeCharacters({ employees }: EmployeeCharactersProps) {
  const mixersRef = useRef<Map<string, AnimationMixer>>(new Map())
  const skeletonsRef = useRef<Map<string, Skeleton>>(new Map())
  const currentActionsRef = useRef<Map<string, AnimationState>>(new Map())
  const clock = useRef(new Clock())

  const employeeGroups = useMemo(() => {
    return employees.map(employee => createEmployeeCharacter(employee))
  }, [employees])

  useFrame((state, delta) => {
    const time = clock.current.getDelta()
    
    mixersRef.current.forEach((mixer, id) => {
      mixer.update(time)
    })

    // Update procedural animations
    employees.forEach(employee => {
      const group = state.scene.getObjectByName(`employee-${employee.id}`)
      if (group) {
        updateProceduralAnimation(group, employee, time)
      }
    })
  })

  useEffect(() => {
    return () => {
      mixersRef.current.forEach(mixer => mixer.uncacheRoot(mixer.getRoot()))
      mixersRef.current.clear()
      skeletonsRef.current.clear()
    }
  }, [])

  return (
    <group>
      {employeeGroups.map((group, index) => (
        <primitive key={employees[index].id} object={group} />
      ))}
    </group>
  )
}

function createEmployeeCharacter(employee: Employee): Group {
  const group = new Group()
  group.name = `employee-${employee.id}`
  group.position.set(...employee.position)
  group.rotation.set(...employee.rotation)

  const roleInfo = EMPLOYEE_ROLES[employee.role]
  const suitColor = roleInfo.color
  const skinTone = new Color().setHSL(0.08 + Math.random() * 0.05, 0.4, 0.5 + Math.random() * 0.1)

  // Materials
  const skinMaterial = new MeshStandardMaterial({ 
    color: skinTone,
    roughness: 0.7,
    metalness: 0,
    transparent: false,
  })

  const suitMaterial = new MeshStandardMaterial({ 
    color: new Color(suitColor).multiplyScalar(0.3),
    roughness: 0.5,
    metalness: 0.1,
  })

  const shirtMaterial = new MeshStandardMaterial({ 
    color: 0xFFFFFF,
    roughness: 0.6,
    metalness: 0,
  })

  const hairMaterial = new MeshStandardMaterial({ 
    color: new Color().setHSL(0.1, 0.2, 0.15 + Math.random() * 0.1),
    roughness: 0.8,
    metalness: 0,
  })

  const eyeMaterial = new MeshStandardMaterial({ 
    color: 0x000000,
    roughness: 0.3,
    metalness: 0,
  })

  // Body proportions
  const height = 1.75 + (Math.random() - 0.5) * 0.15
  const bodyScale = height / 1.75

  // Torso
  const torso = new Mesh(
    new BoxGeometry(0.5 * bodyScale, 0.7 * bodyScale, 0.25 * bodyScale),
    suitMaterial
  )
  torso.position.y = 1.0 * bodyScale
  torso.castShadow = true
  torso.receiveShadow = true
  group.add(torso)

  // Shirt visible at neck
  const shirt = new Mesh(
    new BoxGeometry(0.48 * bodyScale, 0.15 * bodyScale, 0.26 * bodyScale),
    shirtMaterial
  )
  shirt.position.y = 1.35 * bodyScale
  group.add(shirt)

  // Head
  const head = new Mesh(
    new SphereGeometry(0.22 * bodyScale, 16, 16),
    skinMaterial
  )
  head.position.y = 1.6 * bodyScale
  head.castShadow = true
  head.name = 'head'
  group.add(head)

  // Hair
  const hair = new Mesh(
    new SphereGeometry(0.23 * bodyScale, 16, 16),
    hairMaterial
  )
  hair.position.y = 1.62 * bodyScale
  hair.scale.set(1, 0.8, 1)
  group.add(hair)

  // Eyes
  const eyeGeometry = new SphereGeometry(0.025 * bodyScale, 8, 8)
  const leftEye = new Mesh(eyeGeometry, eyeMaterial)
  leftEye.position.set(-0.06 * bodyScale, 1.62 * bodyScale, 0.2 * bodyScale)
  group.add(leftEye)

  const rightEye = new Mesh(eyeGeometry, eyeMaterial)
  rightEye.position.set(0.06 * bodyScale, 1.62 * bodyScale, 0.2 * bodyScale)
  group.add(rightEye)

  // Eyebrows
  const browGeometry = new BoxGeometry(0.07 * bodyScale, 0.01 * bodyScale, 0.01 * bodyScale)
  const browMaterial = new MeshStandardMaterial({ color: hairMaterial.color })
  const leftBrow = new Mesh(browGeometry, browMaterial)
  leftBrow.position.set(-0.06 * bodyScale, 1.66 * bodyScale, 0.21 * bodyScale)
  group.add(leftBrow)

  const rightBrow = new Mesh(browGeometry, browMaterial)
  rightBrow.position.set(0.06 * bodyScale, 1.66 * bodyScale, 0.21 * bodyScale)
  group.add(rightBrow)

  // Arms
  const armGeometry = new CylinderGeometry(0.06 * bodyScale, 0.05 * bodyScale, 0.6 * bodyScale, 8)
  
  const leftArm = new Mesh(armGeometry, suitMaterial)
  leftArm.position.set(-0.35 * bodyScale, 1.0 * bodyScale, 0)
  leftArm.rotation.z = Math.PI / 2
  leftArm.name = 'leftArm'
  leftArm.castShadow = true
  group.add(leftArm)

  const rightArm = new Mesh(armGeometry, suitMaterial)
  rightArm.position.set(0.35 * bodyScale, 1.0 * bodyScale, 0)
  rightArm.rotation.z = -Math.PI / 2
  rightArm.name = 'rightArm'
  rightArm.castShadow = true
  group.add(rightArm)

  // Hands
  const handGeometry = new SphereGeometry(0.065 * bodyScale, 8, 8)
  const leftHand = new Mesh(handGeometry, skinMaterial)
  leftHand.position.set(-0.65 * bodyScale, 0.7 * bodyScale, 0)
  leftHand.name = 'leftHand'
  group.add(leftHand)

  const rightHand = new Mesh(handGeometry, skinMaterial)
  rightHand.position.set(0.65 * bodyScale, 0.7 * bodyScale, 0)
  rightHand.name = 'rightHand'
  group.add(rightHand)

  // Legs
  const legGeometry = new CylinderGeometry(0.08 * bodyScale, 0.06 * bodyScale, 0.85 * bodyScale, 8)
  
  const leftLeg = new Mesh(legGeometry, suitMaterial)
  leftLeg.position.set(-0.15 * bodyScale, 0.4 * bodyScale, 0)
  leftLeg.name = 'leftLeg'
  leftLeg.castShadow = true
  group.add(leftLeg)

  const rightLeg = new Mesh(legGeometry, suitMaterial)
  rightLeg.position.set(0.15 * bodyScale, 0.4 * bodyScale, 0)
  rightLeg.name = 'rightLeg'
  rightLeg.castShadow = true
  group.add(rightLeg)

  // Shoes
  const shoeGeometry = new BoxGeometry(0.12 * bodyScale, 0.05 * bodyScale, 0.25 * bodyScale)
  const shoeMaterial = new MeshStandardMaterial({ color: 0x111111, roughness: 0.3, metalness: 0.2 })
  
  const leftShoe = new Mesh(shoeGeometry, shoeMaterial)
  leftShoe.position.set(-0.15 * bodyScale, 0.025 * bodyScale, 0.05 * bodyScale)
  group.add(leftShoe)

  const rightShoe = new Mesh(shoeGeometry, shoeMaterial)
  rightShoe.position.set(0.15 * bodyScale, 0.025 * bodyScale, 0.05 * bodyScale)
  group.add(rightShoe)

  // Accessories based on role
  addRoleAccessories(group, employee.role, bodyScale, materials)

  // Name tag
  const nameTag = createNameTag(employee.name, bodyScale)
  nameTag.position.y = 2.0 * bodyScale
  group.add(nameTag)

  // Status indicator
  const statusIndicator = createStatusIndicator(employee.status, bodyScale)
  statusIndicator.position.set(0, 1.9 * bodyScale, 0.3 * bodyScale)
  statusIndicator.name = 'statusIndicator'
  group.add(statusIndicator)

  // Store references for animation
  group.userData = {
    employeeId: employee.id,
    height: bodyScale,
    parts: {
      head,
      leftArm,
      rightArm,
      leftHand,
      rightHand,
      leftLeg,
      rightLeg,
      leftEye,
      rightEye,
      leftBrow,
      rightBrow,
      torso,
    },
    basePositions: {
      leftArm: leftArm.position.clone(),
      rightArm: rightArm.position.clone(),
      leftHand: leftHand.position.clone(),
      rightHand: rightHand.position.clone(),
      leftLeg: leftLeg.position.clone(),
      rightLeg: rightLeg.position.clone(),
      head: head.position.clone(),
    },
    baseRotations: {
      leftArm: leftArm.rotation.clone(),
      rightArm: rightArm.rotation.clone(),
      leftLeg: leftLeg.rotation.clone(),
      rightLeg: rightLeg.rotation.clone(),
      head: head.rotation.clone(),
    },
  }

  return group
}

function addRoleAccessories(group: Group, role: string, scale: number, materials: any) {
  const { suitMaterial, skinMaterial } = materials || {}

  switch (role) {
    case 'CEO':
      // Tie
      const tie = new Mesh(
        new ConeGeometry(0.03 * scale, 0.25 * scale, 4),
        new MeshStandardMaterial({ color: '#FFD700', roughness: 0.3, metalness: 0.2 })
      )
      tie.position.set(0, 1.2 * scale, 0.18 * scale)
      tie.rotation.x = Math.PI
      group.add(tie)

      // Lapel pin
      const pin = new Mesh(
        new SphereGeometry(0.015 * scale, 8, 8),
        new MeshStandardMaterial({ color: '#FFD700', emissive: '#FFD700', emissiveIntensity: 0.5 })
      )
      pin.position.set(-0.15 * scale, 1.3 * scale, 0.18 * scale)
      group.add(pin)
      break

    case 'TECHNICAL_ANALYST':
      // Glasses
      const glassesFrame = new Mesh(
        new BoxGeometry(0.3 * scale, 0.02 * scale, 0.02 * scale),
        new MeshStandardMaterial({ color: '#00D4FF', roughness: 0.2, metalness: 0.5 })
      )
      glassesFrame.position.set(0, 1.62 * scale, 0.22 * scale)
      group.add(glassesFrame)

      const leftLens = new Mesh(
        new CylinderGeometry(0.06 * scale, 0.06 * scale, 0.01 * scale, 16),
        new MeshPhysicalMaterial({ transmission: 0.9, opacity: 0.1, color: '#00D4FF' })
      )
      leftLens.position.set(-0.08 * scale, 1.62 * scale, 0.23 * scale)
      leftLens.rotation.x = Math.PI / 2
      group.add(leftLens)

      const rightLens = leftLens.clone()
      rightLens.position.x = 0.08 * scale
      group.add(rightLens)
      break

    case 'FUNDAMENTAL_ANALYST':
      // Pocket square
      const pocketSquare = new Mesh(
        new BoxGeometry(0.1 * scale, 0.1 * scale, 0.01 * scale),
        new MeshStandardMaterial({ color: '#FF6B6B', roughness: 0.8 })
      )
      pocketSquare.position.set(0.22 * scale, 1.25 * scale, 0.14 * scale)
      group.add(pocketSquare)
      break

    case 'RISK_MANAGER':
      // Badge
      const badge = new Mesh(
        new BoxGeometry(0.06 * scale, 0.08 * scale, 0.01 * scale),
        new MeshStandardMaterial({ color: '#FF4757', emissive: '#FF4757', emissiveIntensity: 0.3 })
      )
      badge.position.set(-0.22 * scale, 1.25 * scale, 0.14 * scale)
      group.add(badge)
      break

    case 'DATA_SCIENTIST':
      // Headphones
      const headband = new Mesh(
        new BoxGeometry(0.25 * scale, 0.02 * scale, 0.02 * scale),
        new MeshStandardMaterial({ color: '#00CED1', roughness: 0.3, metalness: 0.4 })
      )
      headband.position.set(0, 1.7 * scale, 0)
      headband.rotation.z = Math.PI / 2
      group.add(headband)

      const leftEar = new Mesh(
        new CylinderGeometry(0.04 * scale, 0.04 * scale, 0.02 * scale, 16),
        new MeshStandardMaterial({ color: '#00CED1', emissive: '#00CED1', emissiveIntensity: 0.3 })
      )
      leftEar.position.set(-0.25 * scale, 1.62 * scale, 0)
      leftEar.rotation.x = Math.PI / 2
      group.add(leftEar)

      const rightEar = leftEar.clone()
      rightEar.position.x = 0.25 * scale
      group.add(rightEar)
      break
  }
}

function createNameTag(name: string, scale: number): Group {
  const group = new Group()
  
  // Since we can't easily do text in Three.js without a font, we'll use a simple plane
  const tagGeometry = new BoxGeometry(0.8 * scale, 0.15 * scale, 0.01 * scale)
  const tagMaterial = new MeshStandardMaterial({ 
    color: '#0D1B2A',
    roughness: 0.3,
    metalness: 0.2,
  })
  const tag = new Mesh(tagGeometry, tagMaterial)
  group.add(tag)

  // Name text would go here with a proper font loader
  // For now, just a colored indicator
  const indicator = new Mesh(
    new BoxGeometry(0.05 * scale, 0.05 * scale, 0.02 * scale),
    new MeshStandardMaterial({ color: '#00D4FF', emissive: '#00D4FF', emissiveIntensity: 0.5 })
  )
  indicator.position.x = -0.35 * scale
  group.add(indicator)

  return group
}

function createStatusIndicator(status: string, scale: number): Group {
  const group = new Group()

  const statusColors: Record<string, number> = {
    IDLE: 0x8892B0,
    WORKING: 0x00D4FF,
    ANALYZING: 0x2ED573,
    RESEARCHING: 0xA855F7,
    REPORTING: 0xFFD700,
    IN_MEETING: 0xFF6B6B,
    OFFLINE: 0x4A5568,
  }

  const color = statusColors[status] || 0x8892B0

  const indicator = new Mesh(
    new SphereGeometry(0.04 * scale, 8, 8),
    new MeshStandardMaterial({ 
      color,
      emissive: color,
      emissiveIntensity: 1,
    })
  )
  group.add(indicator)

  // Pulse animation data
  group.userData = { baseScale: 1, color }

  return group
}

function updateProceduralAnimation(group: Group, employee: Employee, delta: number) {
  const userData = group.userData
  if (!userData) return

  const { parts, basePositions, baseRotations } = userData
  const time = performance.now() * 0.001
  const animationState = employee.animationState || 'IDLE'

  // Status indicator pulse
  const statusIndicator = group.getObjectByName('statusIndicator')
  if (statusIndicator) {
    const pulseScale = 1 + Math.sin(time * 3) * 0.2
    statusIndicator.scale.setScalar(pulseScale)
  }

  switch (animationState) {
    case 'IDLE':
      // Breathing animation
      const breath = Math.sin(time * 1.5) * 0.02
      parts.torso.position.y = basePositions.torso.y + breath
      parts.head.position.y = basePositions.head.y + breath * 0.5
      
      // Subtle head movement
      parts.head.rotation.y = baseRotations.head.y + Math.sin(time * 0.7) * 0.05
      parts.head.rotation.x = baseRotations.head.x + Math.sin(time * 1.1) * 0.02
      
      // Blinking
      if (Math.sin(time * 10) > 0.95) {
        parts.leftEye.scale.y = 0.1
        parts.rightEye.scale.y = 0.1
      } else {
        parts.leftEye.scale.y = 1
        parts.rightEye.scale.y = 1
      }
      break

    case 'WORKING':
    case 'TYPING':
      // Typing animation
      const typeSpeed = animationState === 'TYPING' ? 8 : 4
      const typeOffset = Math.sin(time * typeSpeed) * 0.15
      
      parts.leftArm.rotation.x = baseRotations.leftArm.x - 0.5 + typeOffset
      parts.rightArm.rotation.x = baseRotations.rightArm.x - 0.5 - typeOffset
      parts.leftHand.position.y = basePositions.leftHand.y + typeOffset * 0.5
      parts.rightHand.position.y = basePositions.rightHand.y - typeOffset * 0.5
      
      // Forward lean
      parts.torso.rotation.x = -0.1
      parts.head.rotation.x = -0.05
      break

    case 'ANALYZING':
      // Looking at screens, occasional head turns
      parts.head.rotation.y = baseRotations.head.y + Math.sin(time * 0.5) * 0.3
      parts.head.rotation.x = baseRotations.head.x + Math.sin(time * 0.8) * 0.1
      
      // Hand on chin gesture occasionally
      if (Math.sin(time * 0.3) > 0.8) {
        parts.rightArm.rotation.x = -1.2
        parts.rightArm.rotation.z = 0.3
        parts.rightHand.position.set(0.1, 1.3, 0.2)
      } else {
        parts.rightArm.rotation.x = baseRotations.rightArm.x
        parts.rightArm.rotation.z = baseRotations.rightArm.z
        parts.rightHand.position.copy(basePositions.rightHand)
      }
      break

    case 'RESEARCHING':
      // Reading documents, turning pages
      parts.head.rotation.x = baseRotations.head.x - 0.2
      parts.leftArm.rotation.x = baseRotations.leftArm.x - 0.8
      parts.rightArm.rotation.x = baseRotations.rightArm.x - 0.5 + Math.sin(time * 2) * 0.2
      break

    case 'REPORTING':
      // Gesturing while speaking
      parts.leftArm.rotation.x = baseRotations.leftArm.x - 0.3 + Math.sin(time * 2) * 0.3
      parts.rightArm.rotation.x = baseRotations.rightArm.x - 0.3 + Math.cos(time * 2) * 0.3
      parts.head.rotation.y = baseRotations.head.y + Math.sin(time * 1.5) * 0.2
      break

    case 'IN_MEETING':
      // Attentive posture, occasional nods
      parts.torso.rotation.x = -0.05
      parts.head.rotation.x = baseRotations.head.x + Math.sin(time * 0.5) * 0.1
      
      if (Math.sin(time * 0.8) > 0.9) {
        parts.head.rotation.x -= 0.15 // Nod
      }
      break

    case 'WALKING':
      // Walking cycle
      const walkSpeed = 6
      const legSwing = Math.sin(time * walkSpeed) * 0.5
      const armSwing = Math.sin(time * walkSpeed) * 0.4
      
      parts.leftLeg.rotation.x = baseRotations.leftLeg.x + legSwing
      parts.rightLeg.rotation.x = baseRotations.rightLeg.x - legSwing
      parts.leftArm.rotation.x = baseRotations.leftArm.x - armSwing
      parts.rightArm.rotation.x = baseRotations.rightArm.x + armSwing
      
      // Body bob
      group.position.y = Math.abs(Math.sin(time * walkSpeed * 2)) * 0.03
      group.rotation.y += Math.sin(time * walkSpeed * 0.5) * 0.01
      break
  }

  // Smooth transitions
  const lerpFactor = 0.1
  Object.keys(parts).forEach(key => {
    const part = parts[key]
    if (part && part.position && basePositions[key]) {
      part.position.lerp(basePositions[key], lerpFactor)
    }
    if (part && part.rotation && baseRotations[key]) {
      part.rotation.lerp(baseRotations[key], lerpFactor)
    }
  })
}

const materials = {
  suitMaterial: new MeshStandardMaterial({ color: 0x112240, roughness: 0.5, metalness: 0.1 }),
  skinMaterial: new MeshStandardMaterial({ color: 0xFFDBAC, roughness: 0.7, metalness: 0 }),
  shirtMaterial: new MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.6, metalness: 0 }),
  hairMaterial: new MeshStandardMaterial({ color: 0x1A1A2E, roughness: 0.8, metalness: 0 }),
}