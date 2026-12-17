import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { StormCommanderPage } from './StormCommanderPage'
import { advanceScene, available, cost, dialogue, formation, missions, newRun, settle, ships, slot } from '../storm-commander/story/chapter'
import { saveRun } from '../storm-commander/story/save'
import { STORM_COMMANDER_HERO_PROFILES } from '../storm-commander/heroes/heroProfiles'
import { STORM_COMMANDER_FACTION_PIECE_ASSETS as art } from '../chess/stormCommanderPieceAssets'
import { STORM_COMMANDER_PIECE_NAMES as roles } from '../storm-commander/tactics/encounterConstants'
import { getDifficultySettings } from '../storm-commander/difficulty/useDifficultySettings'
import { primeGameAudio, playRadioCue, isSoundMuted, setSoundMuted } from '../storm-commander/audio/gameAudio'
import '../styles/story.css'

const cast = {
  Prank: 'prank-sumatra', Lilith: 'captain-lilith-haraway', Fenris: 'fenris-scry',
  Thalia: 'thalia-mott', Trace: 'admiral-bishop-john-trace',
}
const names = ids => ids.map(id => ships[id][0]).join(', ') || 'None'

function Deployment({ run, setRun }) {
  const { index, active } = run
  const mission = missions[index]
  const pieces = formation(run)
  const ids = available(run)
  const valid = active.some(id => id !== 'loan') && cost(active) <= mission.cap
  return <>
    <h1>Deploy your fleet</h1>
    <p>{mission.objective.text} {mission.hint}</p>
    <div className="manifest">
      <div className="chart" style={{ '--size': mission.size }} aria-label="Deployment preview">
        {Array.from({ length: mission.size ** 2 }, (_, i) => {
          const x = i % mission.size
          const y = Math.floor(i / mission.size)
          const piece = pieces.find(p => p.square.x === x && p.square.y === y)
          return <span key={i} className={index === 2 && i === 6 ? 'jump' : ''}>
            {piece ? <img src={art[piece.faction][piece.type]} alt={piece.name || piece.faction + ' ' + roles[piece.type]} /> : index === 2 && i === 6 ? 'G7' : ''}
          </span>
        })}
      </div>
      <div className="crew">
        <strong aria-live="polite">{cost(active)} / {mission.cap} points · Tap to swap</strong>
        {ids.map(id => {
          const [name, type] = ships[id]
          const selected = active.includes(id)
          function toggle() {
            let next = selected ? active.filter(item => item !== id) : [...active, id]
            if (!selected && index === 1 && (id === 'bell' || id === 'odds') && cost(next) > mission.cap) {
              next = next.filter(item => item !== (id === 'bell' ? 'odds' : 'bell'))
            }
            setRun({ ...run, active: next })
          }
          return <button key={id} aria-pressed={selected} onClick={toggle}>
            <img alt="" src={art.pirate[type]} />
            <span>{name}<small>{roles[type]} · {cost([id])} pt</small></span>
            <b>{selected ? slot(index, active, id) : 'Reserve'}</b>
          </button>
        })}
      </div>
    </div>
    {ids.includes('loan') && <p>Thalia offers a scout for this battle. Deploy your own ship alongside it.</p>}
    <button className="launch" disabled={!valid} onClick={() => setRun({ ...run, phase: 'opening', line: 0 })}>
      {valid ? 'Confirm fleet' : cost(active) > mission.cap ? 'Over budget' : 'Select your ship'}
    </button>
  </>
}

function Transmission({ run, setRun, mission }) {
  const lines = dialogue(run)
  const [speaker, text] = lines[run.line]
  const hero = STORM_COMMANDER_HERO_PROFILES.find(h => h.id === cast[speaker])
  const opening = run.phase === 'opening'
  const last = run.line === lines.length - 1
  const finish = () => setRun(advanceScene(run, getDifficultySettings()))
  useEffect(() => {
    const timer = setTimeout(() => playRadioCue(hero?.faction === 'pirate' ? 'player' : 'opponent'), 0)
    return () => clearTimeout(timer)
  }, [hero, run.line])
  return <>
    <h1>{opening ? mission.title : ['A Voice on the Invoice', 'The Receipt', 'Private Channel'][run.index]}</h1>
    <div className="transmission" style={{ '--signal': hero?.color || '#82def1' }}>
      {hero ? <img alt="" src={hero.assets.radioPortrait} /> : <div className="distress" aria-hidden="true">▂▅▇▅▂</div>}
      <div aria-live="polite" aria-atomic="true">
        <strong>{hero?.fullName || 'Ferry · Weak signal'}</strong>
        <p>“{text}”</p>
      </div>
    </div>
    {opening ? <p className="orders">{mission.objective.text} {mission.hint}</p> :
      <p className="orders">Lost this battle · {names(run.casualties)}<br />
        {run.index === 0 && 'Recovered Toll Bell · '}{cost(run.fleet)} points remaining</p>}
    <button className="launch" onClick={() => last ? finish() : setRun({ ...run, line: run.line + 1 })}>
      {last ? opening ? 'Launch mission' : run.index === 2 ? 'View survivors' : 'Manage armada' : 'Next transmission'}
    </button>
    <button onClick={finish}>Skip scene</button>
  </>
}

function SoundButton() {
  const [muted, setMuted] = useState(isSoundMuted)
  return <button onClick={() => { primeGameAudio(); setSoundMuted(!muted); setMuted(!muted) }}>{muted ? 'Sound off' : 'Sound on'}</button>
}

export function StoryPage({ run, setRun, onBack }) {
  const [saved, setSaved] = useState(true)
  const [hidden, setHidden] = useState(document.hidden)
  const { index, phase } = run
  const mission = missions[index]
  useLayoutEffect(() => {
    // Store only resolved moves, never an animation or a pending AI timer.
    if (saveRun(run)) return
    const timer = setTimeout(() => setSaved(false), 0)
    return () => clearTimeout(timer)
  }, [run])
  useEffect(() => {
    const update = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])
  const move = useCallback(update => setRun(current => {
    if (current.phase !== 'battle') return current
    const battle = typeof update === 'function' ? update(current.battle) : update
    return settle(current, { ...battle, passed: null })
  }), [setRun])
  function end() {
    if (phase !== 'complete' && !window.confirm('End this run and erase the checkpoint?')) return
    saveRun(null)
    setRun(null)
    onBack()
  }
  if (phase === 'battle') {
    if (hidden) return null
    return <StormCommanderPage storyBattle={run.battle} onStoryMove={move} onBack={onBack} allowChessDrill={false} />
  }
  return <main className="ferry" key={phase}>
    <section>
      <header>
        <button onClick={onBack}>‹ Title</button>
        <span>The Last Ferry · 0{index + 1}/03</span>
        <SoundButton />
      </header>
      {!saved && <p role="alert">Storage unavailable. Keep this session open.</p>}
      {phase === 'deploy' && <Deployment {...{ run, setRun }} />}
      {['opening', 'after'].includes(phase) && <Transmission {...{ run, setRun, mission }} />}
      {['lost', 'blocked'].includes(phase) && <>
        <h1>{phase === 'lost' ? 'Fleet down' : 'Both fleets blocked'}</h1>
        <p>{phase === 'lost' ? mission.defeat : 'Neither fleet has a legal move.'}</p>
        <p>Retry {mission.title} with your original fleet · {names(run.fleet)}</p>
        <button className="launch" onClick={() => setRun({ ...run, phase: index ? 'deploy' : 'opening', line: 0 })}>Retry</button>
        <button onClick={end}>End run</button>
      </>}
      {phase === 'complete' && <>
        <h1>36 aboard. All safe.</h1>
        <p>{run.lead ? ships[run.lead][0] + ' opened the wake.' : 'Blockade destroyed.'}</p>
        <p className="orders">Escaped · {names(run.fleet)}<br />Lost · {names(run.lost)}</p>
        <button className="launch" onClick={() => setRun(newRun())}>Replay chapter</button>
        <button onClick={end}>Return to title</button>
      </>}
    </section>
  </main>
}
