import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import languages from './utils/languageData.json'
import { loadFonts } from './utils/fonts'
import { buildAtlas } from './utils/textAtlas'
import { buildFlower } from './utils/petalCoordinates'
import Experience from './components/Experience'

// No titles, captions, counts or controls on screen: the sentences are the only text.
// The prepared flower geometry is cached so revisiting this chapter does not rebuild it.
let preparedAssetsPromise

function getPreparedAssets() {
  if (!preparedAssetsPromise) {
    preparedAssetsPromise = loadFonts().then((stacks) => {
      const atlas = buildAtlas(languages, stacks)
      const small = Math.min(window.innerWidth, window.innerHeight) < 700
      const t0 = performance.now()
      const flower = buildFlower(atlas.entries, { density: small ? 0.5 : 0.68 })
      console.info(`[flower] ${flower.count} sentences · ${flower.languages} languages · ${(performance.now() - t0) | 0} ms`)
      return { atlas, flower }
    }).catch((error) => {
      preparedAssetsPromise = null
      throw error
    })
  }
  return preparedAssetsPromise
}

export default function App({ onComplete } = {}) {
  const [data, setData] = useState(null)
  const [playId, setPlayId] = useState(0)

  useEffect(() => {
    let active = true
    getPreparedAssets().then((assets) => { if (active) setData(assets) }).catch((error) => console.error('[flower] could not prepare assets', error))
    const onKey = (e) => (e.key === 'r' || e.key === 'R') && setPlayId((n) => n + 1)
    window.addEventListener('keydown', onKey)
    return () => { active = false; window.removeEventListener('keydown', onKey) }
  }, [])

  return (
    <Canvas
      dpr={[1, 1.4]}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      camera={{ fov: 38, near: 0.05, far: 250, position: [3, 2, 4] }}
    >
      {data && <Experience key={playId} atlas={data.atlas} flower={data.flower} playId={playId} onComplete={onComplete} />}
    </Canvas>
  )
}
