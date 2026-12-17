import { useEffect, useState } from 'react'
import App from '../App'
import { isSoundMuted, primeGameAudio, setSoundMuted, playRadioCue } from '../storm-commander/audio/gameAudio'
import { guide } from './guide'
import { design } from './design'
import pirates from './pirates.webp'
import corporate from './robocorp.webp'
import imperial from './imperials.webp'
import rebels from './rebels.webp'
import '@fontsource/anton/latin.css'
import '@fontsource-variable/dm-sans'
import './website.css'

const fleets = [['Pirates', pirates], ['RoboCorp', corporate], ['Imperials', imperial], ['Rebels', rebels]]
const links = { overview: 'Overview', guide: 'How to Play', design: 'Game Design' }
const number = i => String(i + 1).padStart(2, '0')

function Arrow({ back }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" style={{ rotate: back ? '180deg' : '0deg' }}>
    <path d="M2 12h19m-8-8 8 8-8 8" />
  </svg>
}

function Header({ page }) {
  const [muted, mute] = useState(isSoundMuted)
  function toggle() {
    primeGameAudio()
    setSoundMuted(!muted)
    mute(!muted)
    if (muted) playRadioCue('player')
  }
  return <header>
    <a href="#overview" className="insignia">
      <svg viewBox="0 0 110 54" aria-hidden="true" fill="currentColor">
        <path d="M82 0 60 26h10L41 54l12-23h-8zM0 17h45l5 5H6zm9 8h35l5 5H15zm10 8h30l-3 5H25zm56-16h35l-6 5H70zm0 8h26l-6 5H71zm-6 8h23l-6 5H64z"/>
      </svg><span>Storm Commander</span>
    </a>
    <nav aria-label="Main">{Object.entries(links).map(([id, label]) =>
      <a key={id} href={'#'+id} aria-current={page === id ? 'page' : undefined}>{label}</a>)}</nav>
    <button className="audio-switch" onClick={toggle} aria-label={muted ? 'Enable game sound' : 'Mute game sound'}>
      <svg aria-hidden="true" viewBox="0 0 30 24"><path d="M2 8h5l8-6v20l-8-6H2z"/>
        <path d={muted ? 'M20 8l8 8m0-8-8 8' : 'M19 7q5 5 0 10m4-14q9 9 0 18'} /></svg>
    </button>
  </header>
}

function Play() {
  return <a className="launch-game" href="#play" onClick={primeGameAudio}>
    <svg aria-hidden="true" viewBox="0 0 20 22"><path fill="currentColor" d="M1 0v22l19-11z"/></svg><span>Play Game</span>
  </a>
}

function Cover() {
  const [index, select] = useState(0)
  const [name, image] = fleets[index]
  return <>
    <img key={name} className="fleet-art" src={image} alt="" fetchPriority="high" />
    <main className="cover-copy">
      <h1><span>Storm</span> <span>Commander</span></h1>
      <p>Lead a pirate fleet through a corporate blockade in this chess-inspired space tactics game.</p>
      <div className="cover-links"><Play />
        <a href="#design"><svg aria-hidden="true" viewBox="0 0 32 26"><path d="M16 6Q9 1 1 5v18q8-4 15 1 7-5 15-1V5Q23 1 16 6v18"/></svg>Read GDD</a>
      </div>
    </main>
    <footer>
      <div aria-live="polite" aria-atomic="true">{number(index)} / 04
        <span className="ticks" aria-hidden="true">{fleets.map(([id], i) => <i key={id} className={i === index ? 'lit' : ''}/>)}</span>
        {name}
      </div>
      {[-1, 1].map(step => <button key={step} aria-label={step < 0 ? 'Previous fleet' : 'Next fleet'}
        onClick={() => select((index + step + fleets.length) % fleets.length)}><Arrow back={step < 0}/></button>)}
    </footer>
  </>
}

function Reader({ page, index }) {
  const sections = page === 'guide' ? guide : design
  const [title, lead, ...parts] = sections[index]
  const next = sections[index + 1]
  const url = i => '#' + page + '/' + (i + 1)
  return <main className="reader">
    <aside>
      <h1>{page === 'guide' ? 'How to' : 'Game'} <span>{page === 'guide' ? 'Play' : 'Design'}</span></h1>
      <nav aria-label="Chapters">{sections.map(([name], i) =>
        <a key={name} href={url(i)} aria-current={i === index ? 'page' : undefined}><small>{number(i)}</small>{name}</a>)}</nav>
      <select aria-label="Chapter" value={index} onChange={e => { location.hash = url(Number(e.target.value)) }}>
        {sections.map(([name], i) => <option key={name} value={i}>{number(i)} / {name}</option>)}
      </select>
      <Play />
    </aside>
    <article>
      <h2>{number(index)} / <span>{title}</span></h2>
      <p>{lead}</p>
      {parts.map(([heading, body]) => <section key={heading}><h3>{heading}</h3><p>{body}</p></section>)}
      <a className="read-next" href={next ? url(index + 1) : page === 'guide' ? '#design' : '#overview'}>
        {next ? 'Next: ' + next[0] : page === 'guide' ? 'Read GDD' : 'Overview'}<Arrow />
      </a>
    </article>
  </main>
}

export function Website() {
  const [route, setRoute] = useState(location.hash)
  useEffect(() => {
    function change() {
      setRoute(location.hash)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  const [path, part] = route.slice(1).split('/')
  const page = Object.hasOwn(links, path) ? path : 'overview'
  const index = Number(part) - 1
  if (path === 'play') return <App website />
  return <div className={'storm-site ' + page}>
    <Header page={page}/>
    {page === 'overview' ? <Cover /> : <Reader page={page} index={(page === 'design' ? design : guide)[index] ? index : 0} />}
  </div>
}
