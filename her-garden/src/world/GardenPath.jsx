import { useMemo } from 'react'
import * as THREE from 'three'
import { PATH, heightAt } from './terrain'

// Small, irregular stepping stones make the existing walk route readable without
// turning the garden into a paved road or changing its overall flower design.
export default function GardenPath() {
  const mesh = useMemo(() => {
    const geometry = new THREE.CylinderGeometry(0.43, 0.49, 0.105, 7, 1)
    geometry.scale(1.18, 1, 1.42)
    const material = new THREE.MeshStandardMaterial({
      color: '#a99a7d',
      roughness: 0.96,
      metalness: 0,
    })
    const count = 76
    const stones = new THREE.InstancedMesh(geometry, material, count)
    const dummy = new THREE.Object3D()
    const color = new THREE.Color()
    for (let i = 0; i < count; i++) {
      const t = 0.018 + (0.955 - 0.018) * (i / (count - 1))
      const point = PATH.getPointAt(t)
      const tangent = PATH.getTangentAt(t)
      const side = Math.sin(i * 12.9898) * 0.19
      const x = point.x - tangent.z * side
      const z = point.z + tangent.x * side
      dummy.position.set(x, heightAt(x, z) + 0.035, z)
      dummy.rotation.set(0, Math.atan2(-tangent.x, -tangent.z) + Math.sin(i * 4.1) * 0.08, 0)
      const scale = 0.82 + (Math.sin(i * 8.17) + 1) * 0.11
      dummy.scale.set(scale, 0.72 + (i % 3) * 0.12, scale)
      dummy.updateMatrix()
      stones.setMatrixAt(i, dummy.matrix)
      color.setHSL(0.105 + Math.sin(i * 2.7) * 0.012, 0.13, 0.53 + Math.sin(i * 3.9) * 0.045)
      stones.setColorAt(i, color)
    }
    stones.instanceMatrix.needsUpdate = true
    if (stones.instanceColor) stones.instanceColor.needsUpdate = true
    stones.receiveShadow = true
    return stones
  }, [])
  return <primitive object={mesh} />
}
