import { useEffect, useState } from 'react'
import Background from './components/Background.jsx'
import Miko from './components/Miko.jsx'
import Clock from './components/Clock.jsx'
import RegionPicker from './components/RegionPicker.jsx'
import CyberCard from './components/CyberCard.jsx'
import { REGIONS, describeCode, fetchWeather } from './lib/weather.js'
import { buildScan } from './lib/cyber.js'
import { getAlerts } from './lib/disaster.js'
import { AlertsPanel, ChecklistPanel, ContactsPanel, SafetyPanel } from './components/Disaster.jsx'

// greetings Miko cycles through
const GREETINGS = ['Hi!', 'こんにちは!', 'Namaste!', 'Hola!', 'Bonjour!', '안녕!', 'Hello~']

// things Miko says for each kind of weather
const QUIPS = {
  clear: ['Skies are clean. Neon looks great!', 'All systems sunny!'],
  cloudy: ['Cloud cover detected. Stay sharp.', 'Overcast, but my circuits glow.'],
  fog: ['Visibility low. Stay close, okay?', 'Smog level: mysterious.'],
  rain: ['Share my umbrella?', 'Acid rain? Nope, just rain!'],
  snow: ['Cryo mode on. Cocoa time!', 'Snow in the neon city, so pretty!'],
  storm: ['Eek! That thunder was loud!', 'Stay inside, runner!'],
}

// accent color for each weather type
const ACCENT = {
  clear: '#22d3ee',
  cloudy: '#818cf8',
  fog: '#94a3b8',
  rain: '#38bdf8',
  snow: '#a5f3fc',
  storm: '#f43f5e',
}

// read a saved value from localStorage, or use the default
function loadSaved(key, fallback) {
  const saved = localStorage.getItem(key)
  if (saved) {
    return JSON.parse(saved)
  }
  return fallback
}

// save a value to localStorage
function saveValue(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

// a simple box with a title
function Panel({ children, label }) {
  return (
    <section className="cyber-card p-5 text-cyan-100">
      {label && (
        <p className="mb-3 text-[11px] uppercase tracking-[0.25em] text-cyan-300/80">
          {'>'} {label}
        </p>
      )}
      {children}
    </section>
  )
}

export default function App() {
  const [region, setRegion] = useState(loadSaved('miko-region', REGIONS[0]))
  const [unit, setUnit] = useState(loadSaved('miko-unit', 'C'))
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const [greetingIndex, setGreetingIndex] = useState(0)
  const [quip, setQuip] = useState('')

  // change the greeting every 3.5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setGreetingIndex((i) => (i + 1) % GREETINGS.length)
    }, 3500)
    return () => clearInterval(timer)
  }, [])

  // get the weather whenever the region or retry button changes
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')

    fetchWeather(region, controller.signal)
      .then((result) => {
        setData(result)
        setLoading(false)
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setError(err.message || 'Something went wrong')
        setLoading(false)
      })

    return () => controller.abort()
  }, [region, retryCount])

  function changeRegion(newRegion) {
    setRegion(newRegion)
    saveValue('miko-region', newRegion)
  }

  function toggleUnit() {
    const next = unit === 'C' ? 'F' : 'C'
    setUnit(next)
    saveValue('miko-unit', next)
  }

  // pull out the current weather (if we have it yet)
  const current = data ? data.current : null
  const isDay = current ? current.is_day === 1 : true
  let info = { label: 'Loading…', emoji: '⚡', theme: 'clear' }
  if (current) {
    info = describeCode(current.weather_code, current.is_day)
  }
  const theme = info.theme
  const accent = ACCENT[theme] || ACCENT.clear

  // Miko's mood
  let mood = 'happy'
  if (!isDay) {
    mood = 'sleepy'
  } else if (theme === 'rain' || theme === 'storm') {
    mood = 'rain'
  }

  // convert a Celsius number to whichever unit is selected
  function showTemp(celsius) {
    if (unit === 'C') {
      return Math.round(celsius)
    }
    return Math.round((celsius * 9) / 5 + 32)
  }

  // build the "scan" report from the weather
  let scan = null
  if (current) {
    scan = buildScan({
      city: region.name,
      dateStr: current.time.slice(0, 10),
      timeStr: current.time.slice(11, 16),
      isDay,
      theme,
      tempC: current.temperature_2m,
      feelsC: current.apparent_temperature,
      windKmh: current.wind_speed_10m,
      rainChance: data.daily.precipitation_probability_max[0],
    })
  }

  // disaster warnings for the current weather
  let alerts = []
  if (current) {
    alerts = getAlerts(current, theme, data.daily.precipitation_probability_max[0])
  }

  // Miko says a random quip for the current weather
  function pokeMiko() {
    const list = QUIPS[theme] || QUIPS.clear
    const randomIndex = Math.floor(Math.random() * list.length)
    setQuip(list[randomIndex])
    setTimeout(() => setQuip(''), 3000)
  }

  // "Today" for the first day, otherwise the short weekday name
  function dayName(dateStr, index) {
    if (index === 0) {
      return 'Today'
    }
    const date = new Date(dateStr + 'T12:00:00Z')
    return date.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' })
  }

  return (
    <div className="relative min-h-screen font-tech" style={{ '--accent': accent }}>
      <Background theme={theme} isDay={isDay} />

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6">
        <header className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h1 className="font-cyber text-2xl font-black uppercase tracking-wider text-white sm:text-5xl">
              Miko<span className="text-pink-400">//</span>Weather
            </h1>
            <p className="mt-1 text-[11px] uppercase tracking-[0.3em] text-cyan-300/80">
              My weather app
            </p>
          </div>
          <button
            type="button"
            onClick={toggleUnit}
            className="border border-pink-400 bg-pink-500/15 px-4 py-2 text-sm font-bold uppercase tracking-widest text-pink-200 hover:bg-pink-500/30"
          >
            °{unit} → °{unit === 'C' ? 'F' : 'C'}
          </button>
        </header>

        <div className="grid gap-5 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            <Panel label="Current conditions">
              {error ? (
                <div className="py-6 text-center">
                  <p className="font-cyber text-2xl font-black text-pink-400">CONNECTION LOST</p>
                  <p className="mt-2 text-sm text-cyan-100">{error}</p>
                  <p className="text-xs text-cyan-300/70">Check your connection and try again.</p>
                  <button
                    type="button"
                    onClick={() => setRetryCount(retryCount + 1)}
                    className="mt-3 border border-cyan-300 bg-cyan-400/10 px-5 py-2 text-xs font-bold uppercase tracking-widest text-cyan-200 hover:bg-cyan-400/25"
                  >
                    Try again
                  </button>
                </div>
              ) : !current ? (
                <div className="flex h-56 flex-col items-center justify-center gap-3">
                  <p className="animate-pulse text-xs uppercase tracking-[0.3em] text-cyan-200">
                    Loading weather…
                  </p>
                </div>
              ) : (
                <div className={loading ? 'opacity-60' : ''}>
                  <p className="text-sm uppercase tracking-widest text-cyan-100/80">
                    {region.name}
                    {region.country ? `, ${region.country}` : ''}
                  </p>

                  <div className="mt-2 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-cyber text-7xl font-black leading-none text-white sm:text-8xl">
                        {showTemp(current.temperature_2m)}°
                      </div>
                      <p className="mt-2 font-cyber text-xl font-bold uppercase tracking-wider text-pink-300">
                        {info.label}
                      </p>
                      <p className="text-sm text-cyan-200/80">
                        MAX {showTemp(data.daily.temperature_2m_max[0])}° · MIN{' '}
                        {showTemp(data.daily.temperature_2m_min[0])}°
                      </p>
                    </div>
                    <div className="text-7xl sm:text-9xl" style={{ filter: 'drop-shadow(0 0 18px var(--accent))' }}>
                      {info.emoji}
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                    <div className="border border-cyan-400/30 bg-cyan-400/5 p-3">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-cyan-300/70">Feels like</p>
                      <p className="font-cyber text-lg font-bold text-white">
                        {showTemp(current.apparent_temperature)}°
                      </p>
                    </div>
                    <div className="border border-cyan-400/30 bg-cyan-400/5 p-3">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-cyan-300/70">Humidity</p>
                      <p className="font-cyber text-lg font-bold text-white">{current.relative_humidity_2m}%</p>
                    </div>
                    <div className="border border-cyan-400/30 bg-cyan-400/5 p-3">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-cyan-300/70">Wind</p>
                      <p className="font-cyber text-lg font-bold text-white">
                        {Math.round(current.wind_speed_10m)} km/h
                      </p>
                    </div>
                    <div className="border border-cyan-400/30 bg-cyan-400/5 p-3">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-cyan-300/70">Rain chance</p>
                      <p className="font-cyber text-lg font-bold text-white">
                        {data.daily.precipitation_probability_max[0] ?? 0}%
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 text-xs uppercase tracking-widest text-cyan-300/70">
                    Sunrise {data.daily.sunrise[0].slice(11, 16)} · Sunset {data.daily.sunset[0].slice(11, 16)}
                  </p>
                </div>
              )}
            </Panel>

            {data && (
              <Panel label="Forecast">
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {data.daily.time.map((day, i) => {
                    const dayInfo = describeCode(data.daily.weather_code[i], 1)
                    return (
                      <div key={day} className="min-w-[88px] flex-1 border border-cyan-400/30 bg-cyan-400/5 p-3 text-center">
                        <p className="text-[11px] font-bold uppercase tracking-widest text-pink-300">
                          {dayName(day, i)}
                        </p>
                        <p className="my-1 text-3xl">{dayInfo.emoji}</p>
                        <p className="font-cyber text-sm font-bold text-white">
                          {showTemp(data.daily.temperature_2m_max[i])}°
                        </p>
                        <p className="text-xs text-cyan-300/60">{showTemp(data.daily.temperature_2m_min[i])}°</p>
                      </div>
                    )
                  })}
                </div>
              </Panel>
            )}

            {scan && <CyberCard scan={scan} city={region.name} weatherLabel={info.label} />}

            {current && (
              <Panel label="Warnings">
                <AlertsPanel alerts={alerts} />
              </Panel>
            )}
          </div>

          <div className="space-y-5">
            <Panel>
              <Clock timeZone={data ? data.timezone : undefined} city={region.name} />
            </Panel>

            <Panel>
              <RegionPicker region={region} onChange={changeRegion} />
            </Panel>

            <Panel label="Emergency safety">
              <SafetyPanel country={region.country} />
            </Panel>

            <Panel label="Emergency contacts">
              <ContactsPanel />
            </Panel>

            <Panel label="Ready checklist">
              <ChecklistPanel />
            </Panel>

            <Panel label="Miko">
              <div className="flex flex-col items-center">
                <div className="h-64 w-48">
                  <Miko greeting={quip || GREETINGS[greetingIndex]} mood={mood} onClick={pokeMiko} />
                </div>
                <p className="mt-2 text-center text-[11px] uppercase tracking-widest text-cyan-300/70">
                  Click Miko for a weather mood
                </p>
              </div>
            </Panel>
          </div>
        </div>

        <footer className="mt-8 text-center text-[11px] uppercase tracking-[0.25em] text-cyan-300/60">
          Data from{' '}
          <a className="text-pink-300 underline underline-offset-4" href="https://open-meteo.com/" target="_blank" rel="noreferrer">
            Open-Meteo.com
          </a>
        </footer>
      </main>
    </div>
  )
}
