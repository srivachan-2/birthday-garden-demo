import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { PATH, heightAt } from './terrain'

const DOOR_PROGRESS = 0.985

function makeDoorShape() {
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  shape.lineTo(0, 3.05)
  shape.bezierCurveTo(0, 4.38, 2.5, 4.38, 2.5, 3.05)
  shape.lineTo(2.5, 0)
  shape.closePath()
  return new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.035, bevelThickness: 0.035 })
}

function Vine({ side = 1 }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(side * 1.95, 0.15, 0.5),
    new THREE.Vector3(side * 2.12, 1.05, 0.42),
    new THREE.Vector3(side * 1.76, 2.0, 0.45),
    new THREE.Vector3(side * 1.9, 2.95, 0.42),
    new THREE.Vector3(side * 1.35, 3.75, 0.42),
  ]), [side])
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 36, 0.035, 5, false), [curve])
  return (
    <group>
      <mesh geometry={tube}><meshStandardMaterial color="#29472b" roughness={0.9} /></mesh>
      {Array.from({ length: 11 }, (_, i) => {
        const t = (i + 0.5) / 11
        const p = curve.getPoint(t)
        const tangent = curve.getTangent(t)
        return (
          <group key={i} position={p.toArray()} rotation={[0, Math.atan2(tangent.x, tangent.z) + (i % 2 ? 0.9 : -0.9), 0]}>
            <mesh rotation={[0.25, 0, 0.45]} scale={[0.17, 0.075, 0.025]}>
              <sphereGeometry args={[1, 8, 6]} /><meshStandardMaterial color={i % 3 ? '#477a3d' : '#6d914c'} roughness={0.85} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

export default function GardenDoor({ open = false }) {
  const hinge = useRef()
  const shapeGeometry = useMemo(() => makeDoorShape(), [])
  const place = useMemo(() => {
    const point = PATH.getPointAt(DOOR_PROGRESS)
    const tangent = PATH.getTangentAt(DOOR_PROGRESS)
    return {
      position: [point.x, heightAt(point.x, point.z), point.z],
      rotation: Math.atan2(-tangent.x, -tangent.z),
    }
  }, [])

  useFrame((_, dt) => {
    if (!hinge.current) return
    const target = open ? 1.12 : 0
    hinge.current.rotation.y = THREE.MathUtils.damp(hinge.current.rotation.y, target, 3.2, Math.min(dt, 0.05))
  })

  const stone = '#82715c'
  return (
    <group position={place.position} rotation={[0, place.rotation, 0]}>
      {/* The door is part of the world, not a screen overlay. */}
      <mesh position={[0, 1.73, -0.12]} castShadow receiveShadow>
        <boxGeometry args={[3.72, 3.52, 0.88]} />
        <meshStandardMaterial color="#514537" roughness={1} />
      </mesh>
      <mesh position={[-1.62, 1.78, 0.25]} castShadow receiveShadow>
        <boxGeometry args={[0.72, 3.6, 0.78]} />
        <meshStandardMaterial color={stone} roughness={0.95} />
      </mesh>
      <mesh position={[1.62, 1.78, 0.25]} castShadow receiveShadow>
        <boxGeometry args={[0.72, 3.6, 0.78]} />
        <meshStandardMaterial color="#71614e" roughness={0.95} />
      </mesh>
      <mesh position={[0, 3.38, 0.25]}>
        <torusGeometry args={[1.62, 0.39, 12, 36, Math.PI]} />
        <meshStandardMaterial color="#8c795f" roughness={0.96} />
      </mesh>
      <mesh position={[0, 3.38, 0.29]}>
        <torusGeometry args={[1.24, 0.045, 8, 36, Math.PI]} />
        <meshStandardMaterial color="#c0a078" roughness={0.8} />
      </mesh>
      {/* Irregular stone joints make the arch read as an old garden entrance. */}
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={`left-${i}`} position={[-1.62 + (i % 2) * 0.04, 0.34 + i * 0.48, 0.68]} rotation={[0, 0, (i % 2 ? 1 : -1) * 0.025]}>
          <boxGeometry args={[0.74, 0.045, 0.035]} /><meshStandardMaterial color="#b09a7c" roughness={1} />
        </mesh>
      ))}
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={`right-${i}`} position={[1.62 - (i % 2) * 0.04, 0.34 + i * 0.48, 0.68]} rotation={[0, 0, (i % 2 ? -1 : 1) * 0.025]}>
          <boxGeometry args={[0.74, 0.045, 0.035]} /><meshStandardMaterial color="#b09a7c" roughness={1} />
        </mesh>
      ))}
      <Vine side={-1} /><Vine side={1} />
      <group ref={hinge} position={[-1.25, 0.12, 0.48]}>
        <mesh geometry={shapeGeometry} position={[0, 0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#49301f" roughness={0.78} metalness={0.04} />
        </mesh>
        <mesh position={[1.25, 2.13, 0.19]}>
          <boxGeometry args={[2.18, 0.045, 0.035]} /><meshStandardMaterial color="#a78052" metalness={0.32} roughness={0.55} />
        </mesh>
        <mesh position={[1.25, 0.92, 0.19]}>
          <boxGeometry args={[2.18, 0.045, 0.035]} /><meshStandardMaterial color="#a78052" metalness={0.32} roughness={0.55} />
        </mesh>
        <mesh position={[1.25, 3.16, 0.21]}>
          <torusGeometry args={[0.24, 0.035, 8, 24]} /><meshStandardMaterial color="#d9b477" metalness={0.5} roughness={0.38} />
        </mesh>
        <mesh position={[1.25, 3.16, 0.23]}>
          <sphereGeometry args={[0.12, 16, 12]} /><meshStandardMaterial color="#ffe3a0" emissive="#d99a39" emissiveIntensity={1.8} />
        </mesh>
        <mesh position={[2.16, 1.8, 0.26]}>
          <sphereGeometry args={[0.095, 16, 12]} /><meshStandardMaterial color="#eac67e" metalness={0.7} roughness={0.25} />
        </mesh>
      </group>
      {/* Warm lanterns and a gentle light behind the door. */}
      {[-2.35, 2.35].map((x) => (
        <group key={x} position={[x, 2.65, 0.55]}>
          <mesh castShadow><boxGeometry args={[0.27, 0.42, 0.25]} /><meshStandardMaterial color="#39291d" metalness={0.35} roughness={0.55} /></mesh>
          <mesh position={[0, 0, 0.02]}><boxGeometry args={[0.14, 0.26, 0.15]} /><meshBasicMaterial color="#ffd78a" /></mesh>
          <pointLight color="#ffc36d" intensity={4.5} distance={9} decay={2} />
        </group>
      ))}
      <pointLight position={[0, 2.1, -0.45]} color="#ffc77d" intensity={open ? 8 : 2.8} distance={10} decay={2} />
      {/* Three small stepping stones visually connect the route to the threshold. */}
      {[2.2, 4.0, 5.8].map((z, i) => (
        <mesh key={z} position={[0, -0.015 + i * 0.008, z]} rotation={[-Math.PI / 2, 0, i % 2 ? 0.12 : -0.08]} receiveShadow>
          <circleGeometry args={[0.86 - i * 0.05, 7]} /><meshStandardMaterial color="#777260" roughness={1} />
        </mesh>
      ))}
    </group>
  )
}
