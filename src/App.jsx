import Letter from './Letter.jsx'
import BIRTHDAY_WISHES from './wishes.txt?raw'
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { advanceAnimalSequence, SECRET_ANIMAL_PATTERN } from './animalCode.js'
import { setAmbience } from '../her-garden/src/audio/ambience.js'
import { useValley } from '../her-garden/src/store.js'
import {
  BIRTHDAY_NAME,
  FUNNY_INTRO,
  FUNNY_PHOTOS,
  FUNNY_VIDEOS,
  HER_GALLERY_LINE,
  HER_PHOTOS,
  HER_VIDEOS,
  TRACKS, demo,
} from './content.js'

import Garden from '../her-garden/src/App.jsx'
const LoveWordsFlower = lazy(() => import('../love-words-flower/src/App.jsx'))

const GIFTS = [
  { id: 'song', number: '01', title: 'A song for you', subtitle: 'A little soundtrack', symbol: '♫' },
  { id: 'memories', number: '02', title: 'Birthday gallery', subtitle: 'Photos & videos', symbol: '♡' },
  { id: 'funny', number: '03', title: 'Funny moments', subtitle: 'Little chaos & laughter', symbol: '😂' },
  { id: 'wishes', number: '04', title: 'Birthday wishes', subtitle: 'A note made for you', symbol: '✿' },
]

const ANIMALS = [
  { number: '1', name: 'Panda', icon: '🐼' },
  { number: '2', name: 'Dog', icon: '🐶' },
  { number: '3', name: 'Snake', icon: '🐍' },
  { number: '4', name: 'Butterfly', icon: '🦋' },
]

function startSoftMusic(existing) {
  if (existing) {
    existing.context.resume()
    return existing
  }
  const AudioContext = window.AudioContext || window.webkitAudioContext
  if (!AudioContext) return null
  const context = new AudioContext()
  const master = context.createGain()
  master.gain.value = 0.0001
  master.connect(context.destination)
  const filter = context.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 1150
  filter.connect(master)
  const notes = [110, 164.81, 220, 261.63, 329.63]
  const oscillators = notes.map((frequency, index) => {
    const osc = context.createOscillator()
    const voice = context.createGain()
    osc.type = index === 0 ? 'sine' : 'triangle'
    osc.frequency.value = frequency
    voice.gain.value = [0.27, 0.12, 0.12, 0.08, 0.055][index]
    osc.connect(voice)
    voice.connect(filter)
    osc.start()
    return osc
  })
  master.gain.setTargetAtTime(0.035, context.currentTime, 1)
  return { context, master, oscillators }
}

function PhaseNavigation({ previous, next, previousLabel = 'Previous', nextLabel = 'Next' }) {
  return (
    <nav className="phase-navigation" aria-label="Chapter navigation">
      <button type="button" className="phase-nav-button phase-nav-previous" onClick={previous} aria-label={previousLabel}>
        <span aria-hidden="true">←</span> {previousLabel}
      </button>
      {next && <button type="button" className="phase-nav-button phase-nav-next" onClick={next} aria-label={nextLabel}>
        {nextLabel} <span aria-hidden="true">→</span>
      </button>}
    </nav>
  )
}

function FloatingGiftBox({ onOpen }) {
  return (
    <button type="button" className="universe-gift" onClick={onOpen} aria-label="Open your surprise gift">
      <span className="universe-gift-kicker">A SURPRISE GIFT FOR YOU</span>
      <span className="gift-visual" aria-hidden="true">
        <span className="gift-glow" />
        <span className="gift-lid" />
        <span className="gift-body"><span className="gift-ribbon-vertical" /><span className="gift-ribbon-horizontal" /></span>
        <span className="gift-bow gift-bow-left" /><span className="gift-bow gift-bow-right" />
        <span className="gift-spark gift-spark-one">✦</span><span className="gift-spark gift-spark-two">✧</span>
      </span>
      <span className="universe-gift-cta">Open your gift <span>↗</span></span>
    </button>
  )
}

function GiftBoxes({ onOpen }) {
  return (
    <div className="mystery-box-layer" aria-label="Four birthday gifts">
      {GIFTS.map((gift, index) => (
        <button
          type="button"
          className={`mystery-box mystery-box-${index + 1}`}
          key={gift.id}
          onClick={() => onOpen(gift.id)}
          aria-label={`Open gift ${gift.number}: ${gift.title}`}
        >
          <span className="mystery-box-aura" />
          <span className="mystery-box-lid" />
          <span className="mystery-box-body"><i /><b /></span>
          <span className="mystery-box-number">{gift.number}</span>
          <span className="mystery-box-caption">
            <strong><span>{gift.symbol}</span> {gift.title}</strong>
            <small>{gift.subtitle}</small>
          </span>
        </button>
      ))}
    </div>
  )
}

function HeartDrift() {
  return (
    <div className="heart-drift" aria-hidden="true">
      {['♡', '♥', '♡', '♥', '♡', '♥'].map((heart, index) => <span className={`floating-heart floating-heart-${index + 1}`} key={index}>{heart}</span>)}
    </div>
  )
}

const GALLERY_COMPLIMENTS = ['Bloom','Glow','Joy','Wonder','Dream','Shine','✧','♡']
const FUNNY_FLOATING_LINES = ['Oops!','Encore','Smile','Take two','Again!','Surprise','✧','♡']
function FloatingCompliments({ funny = false }) {
  const phrases = funny ? FUNNY_FLOATING_LINES : GALLERY_COMPLIMENTS
  return (
    <div className={`floating-compliments${funny ? ' floating-compliments-funny' : ''}`} aria-hidden="true">
      {phrases.map((phrase, index) => (
        <span className={`floating-compliment floating-compliment-${index + 1}`} key={`${phrase}-${index}`}>{phrase}</span>
      ))}
    </div>
  )
}

function SceneLoading({ label = 'Preparing your little world…' }) {
  return <div className="scene-loading" role="status"><span className="scene-loading-flower">✿</span><span>{label}</span></div>
}

function AnimalPuzzle({ onUnlock }) {
  const sequenceRef = useRef([])

  const handleTap = (number) => {
    const result = advanceAnimalSequence(sequenceRef.current, number, SECRET_ANIMAL_PATTERN)
    sequenceRef.current = result.sequence
    if (result.completed) {
      sequenceRef.current = []
      onUnlock()
    }
  }

  return (
    <section className="animal-puzzle" aria-label="Four keepsake icons">
      <p className="demo-hint">Tap each animal from left to right to reveal the bonus chapter.</p><div className="animal-box-row">
        {ANIMALS.map((animal) => <button type="button" className="animal-box" key={animal.number} onClick={() => handleTap(animal.number)} aria-label={animal.name}>
          <span className="animal-box-icon">{animal.icon}</span>
        </button>)}
      </div>
    </section>
  )
}

function MusicVisualizer() {
  return <div className="music-visualizer" aria-hidden="true">{Array.from({ length: 28 }, (_, index) => <i key={index} style={{ '--bar-delay': `${(index % 9) * -0.16}s`, '--bar-height': `${10 + ((index * 7) % 22)}px` }} />)}</div>
}

function GardenLanding({ children, ...props }) {
  const [ready, setReady] = useState(false)
  const reveal = useCallback(() => setReady(true), [])
  return <>
    <Garden {...props} onReady={reveal} />
    {ready && children}
    <div className="boot garden-curtain" aria-hidden={ready} role="status">Waking up the garden.</div>
  </>
}

export default function App() {
  const [gardenRun, setGardenRun] = useState(0)
  const [phase, setPhase] = useState('garden')
  const [doorNear, setDoorNear] = useState(false)
  const [doorOpen, setDoorOpen] = useState(false)
  const [gardenSound, setGardenSound] = useState(true)
  const gardenSoundRef = useRef(true)
  const [musicOn, setMusicOn] = useState(false)
  const [flowerDone, setFlowerDone] = useState(false)
  const [funnyReadyStep, setFunnyReadyStep] = useState(0)
  const [secretPasswordInput, setSecretPasswordInput] = useState('')
  const [secretUnlocked, setSecretUnlocked] = useState(null)
  const {SECRET_MESSAGE,SECRET_JOURNEY_STOPS,JOURNEY_CLOSING,letter} = secretUnlocked || {}
  const [secretError, setSecretError] = useState('')
  const progress = useValley((state) => state.scrolled)
  const musicRef = useRef(null)
  const [selectedTrackNumber, setSelectedTrackNumber] = useState('01')

  const handleDoorNear = useCallback((near) => setDoorNear(near), [])
  const markFlowerDone = useCallback(() => setFlowerDone(true), [])

  // Garden ambience is enabled by default. Browsers may defer audible playback
  // until the visitor's first pointer/key gesture, so we retry on that gesture.
  useEffect(() => {
    if (phase !== 'garden') return undefined
    gardenSoundRef.current = true
    setGardenSound(true)
    try { Promise.resolve(setAmbience(true)).catch(() => {}) } catch {}
    const unlockAudio = () => {
      if (!gardenSoundRef.current) return
      try { Promise.resolve(setAmbience(true)).catch(() => {}) } catch {}
    }
    window.addEventListener('pointerdown', unlockAudio, true)
    window.addEventListener('keydown', unlockAudio, true)
    return () => {
      window.removeEventListener('pointerdown', unlockAudio, true)
      window.removeEventListener('keydown', unlockAudio, true)
    }
  }, [phase])

  // Warm the flower chunk while the visitor explores the garden.
  useEffect(() => {
    if (phase === 'garden') import('../love-words-flower/src/App.jsx').catch(() => {})
  }, [phase])

  useEffect(() => () => {
    const activeMusic = musicRef.current
    if (activeMusic) {
      activeMusic.oscillators?.forEach((osc) => { try { osc.stop() } catch {} })
      activeMusic.context?.close?.()
    }
  }, [])

  const toggleGardenSound = () => {
    const next = !gardenSoundRef.current
    gardenSoundRef.current = next
    setAmbience(next)
    setGardenSound(next)
  }

  function enterFlower() {
    gardenSoundRef.current = false
    setAmbience(false)
    setGardenSound(false)
    setDoorOpen(false)
    try {
      const next = startSoftMusic(musicRef.current)
      musicRef.current = next
      setMusicOn(Boolean(next))
    } catch {
      setMusicOn(false)
    }
    setFlowerDone(false)
    setPhase('flower')
  }

  const toggleMusic = () => {
    try {
      const next = startSoftMusic(musicRef.current)
      if (!next) return
      const nextOn = !musicOn
      next.context.resume()
      next.master.gain.setTargetAtTime(nextOn ? 0.035 : 0.0001, next.context.currentTime, 0.45)
      musicRef.current = next
      setMusicOn(nextOn)
    } catch {
      setMusicOn(false)
    }
  }

  function enterWishes() {
    setSecretPasswordInput('')
    setSecretUnlocked(null)
    setSecretError('')
    setPhase('wishes')
  }

  function enterFunny() {
    setFunnyReadyStep(0)
    setPhase('funny')
  }

  function openGift(giftId) {
    if (giftId === 'wishes') enterWishes()
    else if (giftId === 'funny') enterFunny()
    else setPhase(giftId)
  }

  function handleFunnyReady() {
    setFunnyReadyStep((step) => Math.min(2, step + 1))
  }

  const backToGiftHub = () => setPhase('tree')

  const goNext = () => {
    if (phase === 'garden') enterFlower()
    else if (phase === 'flower') setPhase('universe')
    else if (phase === 'universe') setPhase('tree')
    else if (phase === 'tree') setPhase('song')
    else if (phase === 'song') setPhase('memories')
    else if (phase === 'memories') enterFunny()
    else if (phase === 'funny') enterWishes()
    else if (phase === 'wishes' || phase === 'secret' || phase === 'journey') restartJourney()
  }

  const goPrevious = () => {
    if (phase === 'flower') setPhase('garden')
    else if (phase === 'universe') setPhase('flower')
    else if (phase === 'tree') setPhase('universe')
    else if (phase === 'song' || phase === 'memories' || phase === 'funny' || phase === 'wishes') setPhase('tree')
    else if (phase === 'secret') setPhase('wishes')
    else if (phase === 'journey') setPhase('secret')
  }

  function restartJourney() {
    setGardenRun(n => n + 1)
    useValley.getState().set({ scrolled: 0, focus: null, started: false })
    setDoorNear(false)
    setDoorOpen(false)
    setFlowerDone(false)
    setFunnyReadyStep(0)
    setSecretPasswordInput('')
    setSecretError('')
    setSecretUnlocked(null)
    gardenSoundRef.current = false
    setAmbience(false)
    setGardenSound(false)
    if (musicRef.current) {
      musicRef.current.master.gain.setTargetAtTime(0.0001, musicRef.current.context.currentTime, 0.4)
      setMusicOn(false)
    }
    setPhase('garden')
  }

  function unlockSecretGate() {
    setSecretPasswordInput('')
    setSecretUnlocked(null)
    setSecretError('')
    setPhase('secret')
  }

  function submitSecretPassword(event) {
    event.preventDefault()
    if (secretPasswordInput.trim().toLowerCase() === 'bloom') {
      setSecretUnlocked(demo)
      setSecretError('')
    } else setSecretError('404')
    setSecretPasswordInput('')
  }

  return (
    <>
      {phase === 'garden' && <GardenLanding key={gardenRun} showOverlay={false} onDoorNear={handleDoorNear} doorOpen={doorOpen}>
        <div className="garden-controls">
          <div className="topline">
            <div className="mark">A GARDEN MADE FOR YOU <span className="mark-flower">✿</span></div>
            <button type="button" className="sound-pill" onClick={toggleGardenSound} aria-pressed={gardenSound}>{gardenSound ? '♫ Garden sounds on' : '♫ Garden sounds off'}</button>
          </div>
          {!doorNear && <div className="game-hud">
            <div className="objective-label">YOUR JOURNEY</div>
            <div className="objective-title">Follow the flowers</div>
            <div className="journey-track"><span style={{ width: `${Math.min(100, Math.max(0, progress * 100))}%` }} /></div>
            <div className="control-hint"><span className="keycap">W</span><span className="keycap">S</span><span>walk</span><i /><span className="keycap">A</span><span>left</span><i /><span className="keycap">D</span><span>right</span><i /><span>drag to look</span></div>
          </div>}
          {!doorNear && <div className="touch-hint">Swipe with two fingers to walk · drag to look</div>}
          <div className="garden-footer"><span>FOLLOW THE FLOWERS</span><span>MADE WITH A LITTLE MAGIC ✿</span></div>
          {doorNear && <div className="door-interaction" role="status">
            {!doorOpen ? <>
              <span className="door-interaction-kicker">YOU FOUND SOMETHING</span>
              <h2>A little door, hidden among the flowers.</h2>
              <p>It seems to be waiting for you.</p>
              <button type="button" className="gold-button" onClick={() => setDoorOpen(true)}>Open the door <span>↗</span></button>
              <div className="interaction-hint">Press E to open</div>
            </> : <>
              <span className="door-interaction-kicker">THE DOOR IS OPEN</span>
              <h2>Would you like to enter?</h2>
              <button type="button" className="gold-button" onClick={enterFlower}>Enter the little world <span>→</span></button>
              <div className="interaction-hint">Press E to enter</div>
            </>}
          </div>}
          {!doorNear && <div className="walk-hint">WALK DEEPER INTO THE GARDEN <span>↓</span></div>}
        </div>
        <PhaseNavigation previous={restartJourney} next={goNext} previousLabel="Previous" nextLabel="Skip garden" />
      </GardenLanding>}

      {phase === 'flower' && <div className="chapter-screen flower-screen">
        <Suspense fallback={<SceneLoading label="A flower is finding its words…" />}><LoveWordsFlower onComplete={markFlowerDone} /></Suspense>
        <div className="chapter-top">
          <span className="chapter-kicker">CHAPTER TWO · WORDS THAT BLOOM</span>
          <div className="chapter-actions"><button type="button" className="glass-button" onClick={toggleMusic}>{musicOn ? '♫ Music on' : '♫ Turn music on'}</button></div>
        </div>
        <div className="flower-caption"><span>Some feelings are too many for one sentence.</span><div className="waiting-caption">{flowerDone ? 'A little world is waiting beyond…' : 'Watch the words find their shape…'}</div></div>
        <PhaseNavigation previous={goPrevious} next={goNext} nextLabel="Next" />
      </div>}

      {phase === 'universe' && <div className="chapter-screen universe-screen">
        <iframe title="I Miss You Universe" src="/i-miss-you-universe/index.html" className="universe-frame" />
        <div className="universe-top-actions"><button type="button" className="glass-button" onClick={toggleMusic}>{musicOn ? '♫ Music on' : '♫ Turn music on'}</button></div>
        <FloatingGiftBox onOpen={() => setPhase('tree')} />
        <PhaseNavigation previous={goPrevious} next={goNext} nextLabel="Open gift" />
      </div>}

      {phase === 'tree' && <div className="chapter-screen tree-screen">
        <iframe title="One Tree Four Seasons" src="/one-tree-four-seasons/index.html" className="tree-frame" />
        <GiftBoxes onOpen={openGift} />
        <PhaseNavigation previous={goPrevious} next={goNext} nextLabel="Open gift 01" />
      </div>}

      {phase === 'song' && <div className="gift-detail-screen song-screen">
        <section className="gift-detail-card song-card">
          <div className="gift-detail-number">GIFT 01</div>
          <div className="gift-detail-symbol">♫</div>
          <p className="eyebrow">A LITTLE SOUNDTRACK</p>
          <h1>Four songs for you</h1>
          <p className="gift-detail-copy">A little collection, saved for this corner of our world.</p>
          <MusicVisualizer />
          <div className="song-options">
            {TRACKS.map(track=><button key={track.number} aria-pressed={track.number===selectedTrackNumber} onClick={()=>setSelectedTrackNumber(track.number)}>Song {track.number}</button>)}
          </div>
          {TRACKS.filter(t=>t.number===selectedTrackNumber).map(t=><div key={t.number}>
            <div className="demo-slot track-slot" role="status"><b>♫</b>{t.title}<small>Track {t.number} · Demo only</small></div>
          </div>)}
        </section>
        <PhaseNavigation previous={backToGiftHub} next={goNext} previousLabel="Four seasons" nextLabel="Gift 02" />
      </div>}

      {phase === 'memories' && <div className="gift-detail-screen memories-screen">
        <FloatingCompliments />
        <section className="gift-detail-card memories-card">
          <div className="gift-detail-number">GIFT 02</div>
          <div className="gift-detail-symbol">♡</div>
          <p className="eyebrow">BIRTHDAY GARDEN</p>
          <h1>Birthday gallery</h1>
          <p className="gift-detail-copy">{HER_GALLERY_LINE}</p>
          <section className="media-section">
            <div className="media-section-heading"><span>01 · PHOTOS</span><h2>Snapshots</h2></div>
            <div className="memory-photo-grid">
              {HER_PHOTOS.map((photo, index) => <article className="memory-photo-card" key={photo.src} style={{ '--float-delay': `${(index % 6) * -0.65}s`, '--float-duration': `${5.2 + (index % 4) * 0.55}s` }}>
                <div className="demo-slot"><b>✿</b>{photo.src}</div>
              </article>)}
            </div>
          </section>
          <section className="media-section">
            <div className="media-section-heading"><span>02 · VIDEOS</span><h2>Little moments in motion</h2></div>
            <div className="memory-video-grid">
              {HER_VIDEOS.map((video, index) => <article className="memory-video-card" key={video.src} style={{ '--float-delay': `${(index % 4) * -0.8}s` }}>
                <div className="demo-slot"><b>▷</b>{video.src}</div>
              </article>)}
            </div>
          </section>
        </section>
        <PhaseNavigation previous={backToGiftHub} next={goNext} previousLabel="Four seasons" nextLabel="Gift 03" />
      </div>}

      {phase === 'funny' && <div className="gift-detail-screen funny-screen">
        {funnyReadyStep >= 2 && <FloatingCompliments funny />}
        <section className="gift-detail-card funny-card">
          <div className="gift-detail-number">GIFT 03</div>
          <div className="gift-detail-symbol">😂</div>
          {!funnyReadyStep || funnyReadyStep < 2 ? <div className="funny-ready-gate">
            <p className="eyebrow">A LITTLE CHAOS, A LOT OF LOVE</p>
            <h1>Are you ready?</h1>
            <p className="gift-detail-copy">There are some memories you may not be prepared for.</p>
            <button type="button" className="funny-ready-button" onClick={handleFunnyReady}>
              {funnyReadyStep === 0 ? 'Are you ready?' : 'Really ready?'} <span>♡</span>
            </button>
            {funnyReadyStep === 1 && <small className="funny-ready-hint">One more tap…</small>}
          </div> : <>
            <p className="eyebrow">THE FUNNY SIDE</p>
            <h1>Little chaos & laughter</h1>
            <p className="funny-intro">{FUNNY_INTRO}</p>
            <section className="media-section">
              <div className="media-section-heading"><span>01 · FUNNY PICTURES</span><h2>Our silly moments</h2></div>
              <div className="memory-photo-grid funny-photo-grid">
                {FUNNY_PHOTOS.map((photo, index) => <article className="memory-photo-card" key={photo.src} style={{ '--float-delay': `${(index % 6) * -0.7}s`, '--float-duration': `${5.5 + (index % 3) * 0.6}s` }}>
                  <div className="demo-slot"><b>✿</b>{photo.src}</div>
                </article>)}
              </div>
            </section>
            <section className="media-section">
              <div className="media-section-heading"><span>02 · FUNNY VIDEO</span><h2>One for the replay</h2></div>
              <div className="memory-video-grid funny-video-grid">
                {FUNNY_VIDEOS.map((video, index) => <article className="memory-video-card" key={video.src} style={{ '--float-delay': `${index * -0.8}s` }}>
                  <div className="demo-slot"><b>▷</b>{video.src}</div>
                </article>)}
              </div>
            </section>
          </>}
        </section>
        <PhaseNavigation previous={backToGiftHub} next={funnyReadyStep >= 2 ? goNext : null} previousLabel="Four seasons" nextLabel="Gift 04" />
      </div>}

      {phase === 'wishes' && <div className="wishes-screen">
        <section className="wishes-layout">
          <article className="wishes-card">
            <p className="eyebrow">GIFT 04 · A NOTE MADE FOR YOU</p>
            <div className="wishes-flower">✿</div>
            <h1>Happy Birthday, {BIRTHDAY_NAME}</h1>
            <div className="wishes-divider"><span>♡</span></div>
            <div className="wishes-message">
              <p>{BIRTHDAY_WISHES}</p>
              <HeartDrift />
            </div>
            <p className="wishes-signoff">With love <span>♡</span></p>
          </article>
          <AnimalPuzzle onUnlock={unlockSecretGate} /><footer className="year">Garden Demo</footer>
        </section>
        <PhaseNavigation previous={backToGiftHub} next={goNext} previousLabel="Four seasons" nextLabel="Replay journey" />
      </div>}

      {phase === 'secret' && <div className="secret-screen">
        <section className="secret-gate-card">
          {secretError === '404' ? <div className="secret-decoy" role="status">
            <div className="secret-lock-icon">✧</div>
            <p className="secret-error-kicker">FOOLED YOU..!</p>
            <h1>ERROR 404</h1>
            <p className="secret-decoy-copy">This little page seems to have wandered off.</p>
            <button type="button" className="secret-return-button" onClick={() => { setSecretError(''); setSecretPasswordInput('') }}>Return</button>
          </div> : <>
            <p className="eyebrow">BONUS CHAPTER</p>
            <div className="secret-lock-icon">✧</div>
            <h1>A little secret, just for you</h1>
            {!secretUnlocked ? <form className="secret-password-form" onSubmit={submitSecretPassword}>
              <label htmlFor="secret-password">Demo code — bloom</label>
              <input id="secret-password" type="password" value={secretPasswordInput} onChange={(event) => setSecretPasswordInput(event.target.value)} placeholder="Enter demo code" autoComplete="off" />
              <button type="submit" className="secret-unlock-button">Open demo <span>↗</span></button>
            {secretError && <p role="alert">{secretError}</p>}</form> : <div className="secret-reveal-content">
              <div className="secret-divider"><span>♡</span></div>
              <p>{SECRET_MESSAGE}</p>
              <button type="button" className="see-journey-button" onClick={() => setPhase('journey')}>See our journey <span>↗</span></button>
            </div>}
          </>}
        </section>
        <PhaseNavigation previous={goPrevious} next={goNext} previousLabel="Birthday wishes" nextLabel="Replay journey" />
      </div>}

      {phase === 'journey' && <div className="secret-journey-screen">
        <Letter text={letter} />
        <header className="secret-journey-header">
          <p className="secret-journey-kicker">SEASONAL WALK</p>
          <h1>Our journey, one memory at a time</h1>
          <p>{JOURNEY_CLOSING}</p>
        </header>
        <div className="beach-roadmap">
          <div className="roadmap-route" aria-hidden="true" />
          {SECRET_JOURNEY_STOPS.map((stop, index) => <article className={`journey-memory journey-memory-${index % 2 === 0 ? 'left' : 'right'}`} key={`${stop.title}-${index}`}>
            <span className="journey-stop-number">{stop.number || String(index + 1).padStart(2, '0')}</span>
            <div className="journey-memory-card">
              <div className="demo-slot"><b>{["✿","☀","❧","❄"][index]}</b>{stop.date}</div>
              <div className="journey-memory-copy">
                <span>{stop.date}</span>
                <h2>{stop.title}</h2>
                {stop.text && <p>{stop.text}</p>}
              </div>
            </div>
          </article>)}
          <div className="roadmap-finish"><span>♡</span><strong>TO BE CONTINUED</strong></div>
        </div>
        <PhaseNavigation previous={() => setPhase('secret')} next={restartJourney} previousLabel="Secret note" nextLabel="Replay journey" />
      </div>}
    </>
  )
}
