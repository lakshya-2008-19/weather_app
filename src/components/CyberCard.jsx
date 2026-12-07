import { useEffect, useState } from 'react'
import { meterColor } from '../lib/cyber.js'

// shows the briefing one letter at a time
function useTypedText(fullText) {
  const [shown, setShown] = useState('')

  useEffect(() => {
    setShown('')
    let count = 0
    const timer = setInterval(() => {
      count = count + 1
      setShown(fullText.slice(0, count))
      if (count >= fullText.length) {
        clearInterval(timer)
      }
    }, 18)
    return () => clearInterval(timer)
  }, [fullText])

  return shown
}

export default function CyberCard({ scan, city, weatherLabel }) {
  const [copied, setCopied] = useState(false)
  const typedText = useTypedText(scan.briefing)

  // copy the report text to the clipboard
  async function copyReport() {
    const report = [
      `[${scan.code}] CYBER WEATHER SCAN // ${city.toUpperCase()}`,
      `Conditions: ${weatherLabel} | Threat: ${scan.threat.level} (${scan.threat.status})`,
      `Loadout: ${scan.loadout.join(', ')}`,
      `MIKO SAYS: ${scan.tip}`,
    ].join('\n')

    try {
      await navigator.clipboard.writeText(report)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch (err) {
      window.prompt('Copy your scan report:', report)
    }
  }

  return (
    <section className="cyber-card p-5 text-cyan-100">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] uppercase tracking-[0.25em] text-cyan-300/80">
        <span>{'>'} Cyber weather scan</span>
        <span>
          {scan.code} · {scan.sector}
        </span>
      </div>

      <h3 className="mt-3 text-2xl font-black uppercase tracking-wider text-white sm:text-3xl">
        Sector: {city}
      </h3>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <div
          className="rounded-lg border px-3 py-1.5 text-sm font-black uppercase tracking-widest"
          style={{ borderColor: scan.threat.color, color: scan.threat.color }}
        >
          Threat: {scan.threat.level}
        </div>
        <span className="text-xs uppercase tracking-widest text-pink-300">{scan.threat.status}</span>
      </div>

      <p className="mt-4 min-h-[3rem] text-sm leading-relaxed text-cyan-100/90">
        <span className="text-pink-400">{'>'}</span> {typedText}
      </p>

      <div className="mt-4 space-y-2.5">
        {scan.meters.map((meter) => {
          const color = meterColor(meter.value)
          return (
            <div key={meter.label} className="flex items-center gap-3 text-[11px] uppercase tracking-wider">
              <span className="w-28 text-cyan-300/80">{meter.label}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-sm bg-white/10">
                <div className="h-full" style={{ width: `${meter.value}%`, background: color }} />
              </div>
              <span className="w-8 text-right tabular-nums" style={{ color: color }}>
                {meter.value}
              </span>
            </div>
          )
        })}
      </div>

      <div className="mt-4">
        <p className="text-[11px] uppercase tracking-[0.25em] text-cyan-300/80">Recommended loadout</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {scan.loadout.map((item) => (
            <span key={item} className="rounded border border-pink-400/60 bg-pink-500/10 px-2.5 py-1 text-xs font-bold text-pink-200">
              {item}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-cyan-400/40 bg-cyan-400/5 p-3 text-sm">
        <span className="font-black text-pink-300">MIKO SAYS:</span> {scan.tip}
      </div>

      <button
        type="button"
        onClick={copyReport}
        className="mt-4 rounded border border-cyan-300 bg-cyan-400/10 px-4 py-1.5 text-xs font-black uppercase tracking-widest text-cyan-200 hover:bg-cyan-400/25"
      >
        {copied ? 'Copied ✓' : 'Copy report'}
      </button>
    </section>
  )
}
