import { useEffect, useRef, useState } from 'react'
import './App.css'

const moods = [
  { name: 'Heavy', icon: '◒' },
  { name: 'Low', icon: '◔' },
  { name: 'Okay', icon: '◑' },
  { name: 'Light', icon: '◕' },
]

const groundingSteps = [
  ['5', 'things you can see'],
  ['4', 'things you can feel'],
  ['3', 'things you can hear'],
  ['2', 'things you can smell'],
  ['1', 'thing you can taste'],
]

function Icon({ name, size = 20 }) {
  const paths = {
    home: <><path d="M3 11.5 12 4l9 7.5" /><path d="M5.5 10.5V20h13v-9.5M9 20v-6h6v6" /></>,
    breathe: <><circle cx="12" cy="12" r="8" /><path d="M12 8v8M8 12h8" /></>,
    journal: <><path d="M6 3h9l3 3v15H6z" /><path d="M15 3v4h4M9 11h6M9 15h6" /></>,
    sounds: <><path d="M11 5 7 9H3v6h4l4 4z" /><path d="M15 9a5 5 0 0 1 0 6M18 6a9 9 0 0 1 0 12" /></>,
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

function App() {
  const [active, setActive] = useState('home')
  const [mood, setMood] = useState(null)
  const [breathing, setBreathing] = useState(false)
  const [breathPhase, setBreathPhase] = useState('Breathe in')
  const [seconds, setSeconds] = useState(0)
  const [journal, setJournal] = useState(() => localStorage.getItem('darkout-journal') || '')
  const [sound, setSound] = useState(null)
  const [groundingStep, setGroundingStep] = useState(-1)
  const audioRef = useRef(null)

  useEffect(() => {
    localStorage.setItem('darkout-journal', journal)
  }, [journal])

  useEffect(() => {
    if (!breathing) return
    const timer = setInterval(() => {
      setSeconds((value) => {
        const next = value + 1
        setBreathPhase(next % 8 < 4 ? 'Breathe in' : 'Breathe out')
        if (next >= 60) {
          setBreathing(false)
          setBreathPhase('Complete')
          return 60
        }
        return next
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [breathing])

  function stopSound() {
    if (audioRef.current) {
      clearInterval(audioRef.current)
      audioRef.current = null
    }
    setSound(null)
  }

  function playTone(kind) {
    if (sound === kind) {
      stopSound()
      return
    }
    stopSound()
    setSound(kind)
    const context = new (window.AudioContext || window.webkitAudioContext)()
    const gain = context.createGain()
    gain.gain.value = 0.025
    gain.connect(context.destination)
    const osc = context.createOscillator()
    osc.type = kind === 'Rain' ? 'sine' : 'triangle'
    osc.frequency.value = kind === 'Deep space' ? 55 : kind === 'Soft rain' ? 180 : 110
    osc.connect(gain)
    osc.start()
    audioRef.current = setInterval(() => {
      osc.frequency.setTargetAtTime(osc.frequency.value + (Math.random() - 0.5) * 12, context.currentTime, 0.4)
    }, 800)
  }

  const content = {
    home: (
      <>
        <section className="welcome">
          <div>
            <p className="eyebrow">A QUIET MOMENT</p>
            <h1>Stay here for a while.</h1>
            <p className="subtitle">No fixing. No pressure. Just a little space to breathe.</p>
          </div>
          <div className="moon" aria-hidden="true"><span /></div>
        </section>

        <section className="check-in">
          <div className="section-heading">
            <h2>How are you feeling?</h2>
            <span>Right now</span>
          </div>
          <div className="mood-row">
            {moods.map((item) => (
              <button key={item.name} className={mood === item.name ? 'mood active' : 'mood'} onClick={() => setMood(item.name)}>
                <span className="mood-mark">{item.icon}</span>
                <span>{item.name}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="cards">
          <button className="feature-card breathe-card" onClick={() => setActive('breathe')}>
            <span className="feature-icon"><Icon name="breathe" /></span>
            <span><strong>Slow down</strong><small>One minute of breathing</small></span>
            <span className="arrow">→</span>
          </button>
          <button className="feature-card" onClick={() => setActive('journal')}>
            <span className="feature-icon"><Icon name="journal" /></span>
            <span><strong>Write it out</strong><small>A private place for thoughts</small></span>
            <span className="arrow">→</span>
          </button>
          <button className="feature-card" onClick={() => setActive('sounds')}>
            <span className="feature-icon"><Icon name="sounds" /></span>
            <span><strong>Change the sound</strong><small>Let the quiet in</small></span>
            <span className="arrow">→</span>
          </button>
        </section>
      </>
    ),
    breathe: (
      <section className="breathe-screen">
        <p className="eyebrow">A ONE-MINUTE RESET</p>
        <h1>Follow the circle.</h1>
        <div className={breathing ? 'breathing-orb active' : 'breathing-orb'}>
          <span>{breathPhase}</span>
        </div>
        <p className="breath-count">{seconds > 0 ? `${Math.min(60 - seconds, 60)} sec left` : 'Settle into the moment'}</p>
        <button className="primary" onClick={() => { if (breathing) setBreathing(false); else { setSeconds(0); setBreathPhase('Breathe in'); setBreathing(true) } }}>
          {breathing ? 'Pause' : seconds === 60 ? 'Start again' : 'Begin'}
        </button>
      </section>
    ),
    journal: (
      <section className="journal-screen">
        <p className="eyebrow">PRIVATE NOTE</p>
        <h1>Let it out.</h1>
        <p className="subtitle">You don’t need to make it make sense.</p>
        <textarea
          value={journal}
          onChange={(event) => setJournal(event.target.value)}
          placeholder="What is here with you right now?"
          aria-label="Private journal"
        />
        <div className="journal-footer">
          <span>{journal.length} characters</span>
          <span className="saved">Saved on this device</span>
        </div>
      </section>
    ),
    sounds: (
      <section className="sounds-screen">
        <p className="eyebrow">AMBIENT SOUNDS</p>
        <h1>Stay in the quiet.</h1>
        <div className="sound-grid">
          {[
            ['Soft rain', 'Gentle and steady'],
            ['Deep space', 'Low and distant'],
            ['Night air', 'Open and calm'],
          ].map(([name, note]) => (
            <button key={name} className={sound === name ? 'sound-card active' : 'sound-card'} onClick={() => playTone(name)}>
              <span className="sound-bars"><i /><i /><i /><i /><i /></span>
              <span><strong>{name}</strong><small>{note}</small></span>
              <span className="play">{sound === name ? 'Ⅱ' : '▶'}</span>
            </button>
          ))}
        </div>
        {sound && <button className="stop" onClick={stopSound}>Stop sound</button>}
      </section>
    ),
    support: (
      <section className="support-screen">
        <p className="eyebrow">YOU DON'T HAVE TO HANDLE THIS ALONE</p>
        <h1>One small step, right now.</h1>
        <p className="subtitle">Choose what feels useful. You can skip the exercise or stop at any time.</p>

        <div className="support-card grounding-card">
          <p className="eyebrow">A GENTLE GROUNDING EXERCISE</p>
          {groundingStep === -1 ? (
            <>
              <h2>Notice what’s around you.</h2>
              <p>Take this slowly. There’s no need to do it perfectly.</p>
              <button className="primary" onClick={() => setGroundingStep(0)}>Start grounding</button>
            </>
          ) : groundingStep < groundingSteps.length ? (
            <>
              <p className="grounding-count">{groundingSteps[groundingStep][0]}</p>
              <h2>{groundingSteps[groundingStep][1]}</h2>
              <p aria-live="polite">Pause for a moment and notice them, at your own pace.</p>
              <div className="support-actions">
                <button className="primary" onClick={() => setGroundingStep((step) => step + 1)}>Next</button>
                <button className="stop" onClick={() => setGroundingStep(-1)}>Skip exercise</button>
              </div>
            </>
          ) : (
            <>
              <h2>You made it through that moment.</h2>
              <p>Take your time deciding what would help next.</p>
              <button className="primary" onClick={() => setGroundingStep(-1)}>Start again</button>
            </>
          )}
        </div>

        <div className="support-card">
          <p className="eyebrow">IF YOU'RE IN IMMEDIATE DANGER</p>
          <h2>Get urgent help</h2>
          <p>If you’re in India, call emergency services at 112 or go to the nearest emergency department. If you can, reach out to someone you trust and stay with them.</p>
          <a className="primary support-link" href="tel:112">Call 112</a>
        </div>

        <div className="support-card">
          <p className="eyebrow">MENTAL HEALTH SUPPORT IN INDIA</p>
          <h2>Talk to someone</h2>
          <p>Tele-MANAS provides mental health support by phone.</p>
          <a className="primary support-link" href="tel:14416">Call Tele-MANAS · 14416</a>
          <p className="support-note">If you’re outside India, contact your local crisis or emergency service. Darkout is a self-care tool, not a substitute for professional care.</p>
        </div>
      </section>
    ),
  }

  return (
    <div className="app-shell">
      <header>
        <button className="brand" onClick={() => setActive('home')} aria-label="Darkout home">
          <span className="brand-moon">◐</span>
          <span>DARKOUT</span>
        </button>
        <button className="sos" onClick={() => setActive('support')}>Need support</button>
      </header>

      <main>{content[active]}</main>

      <nav aria-label="Primary navigation">
        {[
          ['home', 'Home'],
          ['breathe', 'Breathe'],
          ['journal', 'Journal'],
          ['sounds', 'Sounds'],
        ].map(([key, label]) => (
          <button key={key} className={active === key ? 'nav-item active' : 'nav-item'} onClick={() => setActive(key)}>
            <Icon name={key} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}

export default App
