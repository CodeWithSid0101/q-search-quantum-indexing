import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ActivitySquare,
  BarChart3,
  Database,
  LayoutDashboard,
  Orbit,
  Radar,
  Search,
  Sparkles,
} from 'lucide-react'

const ComplexityMetrics = lazy(() => import('./components/ComplexityMetrics.jsx'))

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Structure Lab', icon: Database },
  { label: 'Search Simulator', icon: Search },
  { label: 'Performance Analytics', icon: BarChart3 },
]

function QuantumStructureVisualizer() {
  const nodes = useMemo(
    () => [
      { id: 1, x: 80, y: 60, z: 0.9, active: true },
      { id: 2, x: 200, y: 40, z: 0.7, active: false },
      { id: 3, x: 315, y: 80, z: 0.85, active: true },
      { id: 4, x: 130, y: 145, z: 0.95, active: true },
      { id: 5, x: 250, y: 160, z: 0.65, active: false },
      { id: 6, x: 365, y: 145, z: 0.82, active: true },
      { id: 7, x: 70, y: 245, z: 0.76, active: false },
      { id: 8, x: 200, y: 260, z: 1, active: true },
      { id: 9, x: 335, y: 240, z: 0.8, active: true },
    ],
    [],
  )

  const links = useMemo(
    () => [
      [1, 2], [2, 3], [1, 4], [2, 5], [3, 6], [4, 5], [5, 6], [4, 7], [5, 8], [6, 9], [7, 8], [8, 9],
    ],
    [],
  )

  return (
    <div className="rounded-2xl border border-[var(--panel-border)] bg-white/5 p-4 backdrop-blur-md">
      <div className="mb-3 flex items-center gap-2 text-cyan-300">
        <Orbit size={16} />
        <p className="text-sm tracking-wide">Quantum B-Tree / qRAM Manifold</p>
      </div>
      <svg viewBox="0 0 440 300" className="h-[280px] w-full rounded-xl bg-[#050813]/80">
        <defs>
          <linearGradient id="edgeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1ce5ff" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#6f5cff" stopOpacity="0.5" />
          </linearGradient>
        </defs>
        {links.map(([a, b]) => {
          const start = nodes.find((n) => n.id === a)
          const end = nodes.find((n) => n.id === b)
          if (!start || !end) return null
          return (
            <motion.line
              key={`${a}-${b}`}
              x1={start.x}
              y1={start.y}
              x2={end.x}
              y2={end.y}
              stroke="url(#edgeGradient)"
              strokeWidth={1.5}
              initial={{ opacity: 0.25 }}
              animate={{ opacity: [0.25, 0.8, 0.25] }}
              transition={{ duration: 4, repeat: Infinity, delay: (a + b) * 0.2 }}
            />
          )
        })}
        {nodes.map((node) => (
          <motion.g
            key={node.id}
            animate={{ scale: node.active ? [1, 1.18, 1] : [1, 1.06, 1] }}
            transition={{ duration: node.active ? 1.6 : 3.2, repeat: Infinity }}
          >
            <circle
              cx={node.x}
              cy={node.y}
              r={11 * node.z}
              fill={node.active ? '#6f5cff' : '#1b2350'}
              className={node.active ? 'drop-shadow-[0_0_15px_rgba(28,229,255,0.9)]' : ''}
            />
            <circle cx={node.x} cy={node.y} r={4.5} fill="#1ce5ff" />
          </motion.g>
        ))}
      </svg>
    </div>
  )
}

function StateMonitor() {
  const [coherence, setCoherence] = useState(95)
  const [entropy, setEntropy] = useState(0.38)

  useEffect(() => {
    const interval = setInterval(() => {
      setCoherence((prev) => Math.max(84, Math.min(99, prev + (Math.random() - 0.5) * 2.4)))
      setEntropy((prev) => Math.max(0.2, Math.min(0.9, prev + (Math.random() - 0.5) * 0.08)))
    }, 1300)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="rounded-2xl border border-[var(--panel-border)] bg-white/5 p-4 backdrop-blur-md">
      <p className="mb-3 flex items-center gap-2 text-sm text-cyan-300">
        <ActivitySquare size={15} />
        State Monitor
      </p>
      <div className="space-y-4 text-sm">
        <div>
          <div className="mb-1 flex justify-between">
            <span className="text-slate-300">Qubit Coherence</span>
            <span className="text-cyan-300">{coherence.toFixed(2)}%</span>
          </div>
          <div className="h-2 rounded-full bg-slate-800">
            <motion.div
              className="h-2 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500"
              animate={{ width: `${coherence}%` }}
            />
          </div>
        </div>
        <div>
          <div className="mb-1 flex justify-between">
            <span className="text-slate-300">Entanglement Entropy</span>
            <span className="text-indigo-300">{entropy.toFixed(3)}</span>
          </div>
          <div className="h-2 rounded-full bg-slate-800">
            <motion.div
              className="h-2 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
              animate={{ width: `${entropy * 100}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function SearchSimulation() {
  const [query, setQuery] = useState('')
  const [running, setRunning] = useState(false)
  const [progress, setProgress] = useState(0)
  const [mode, setMode] = useState('simulator')
  const [backendInfo, setBackendInfo] = useState('idle')
  const [result, setResult] = useState(null)
  const [warning, setWarning] = useState('')

  useEffect(() => {
    if (!running) return undefined
    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + Math.random() * 14
        if (next >= 100) {
          setRunning(false)
          return 100
        }
        return next
      })
    }, 260)
    return () => clearInterval(interval)
  }, [running])

  const runGrover = async () => {
    if (!query.trim()) return
    setProgress(0)
    setRunning(true)
    setBackendInfo('running')
    setResult(null)
    setWarning('')

    try {
      const baseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000'
      const response = await fetch(`${baseUrl}/api/quantum/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          data_size: 256,
          mode,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.detail ?? 'Backend call failed')
      }

      const data = await response.json()
      setResult(data)
      setBackendInfo(`ok:${data.backend}`)
      if (data.warnings?.length) {
        setWarning(data.warnings[0])
      }
      setProgress(100)
      setRunning(false)
    } catch (error) {
      setResult(null)
      setWarning('')
      setBackendInfo(`error:${error.message}`)
      setRunning(false)
    }
  }

  return (
    <div className="rounded-2xl border border-[var(--panel-border)] bg-white/5 p-4 backdrop-blur-md">
      <p className="mb-3 flex items-center gap-2 text-sm text-cyan-300">
        <Search size={15} />
        Search Simulator
      </p>
      <div className="flex flex-col gap-3 md:flex-row">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Query in qRAM index..."
          className="flex-1 rounded-lg border border-indigo-500/40 bg-[#0b1225] px-3 py-2 text-sm text-slate-100 outline-none ring-cyan-300 transition focus:ring"
        />
        <button
          onClick={runGrover}
          className="rounded-lg bg-gradient-to-r from-indigo-500 to-cyan-400 px-4 py-2 text-sm font-semibold text-[#030611] shadow-[0_0_15px_rgba(28,229,255,0.45)]"
        >
          Trigger Grover Iteration
        </button>
      </div>
      <div className="mt-3 flex items-center gap-2 text-xs text-slate-300">
        <span>Backend Mode:</span>
        <button
          onClick={() => setMode('simulator')}
          className={`rounded px-2 py-1 ${mode === 'simulator' ? 'bg-cyan-400/20 text-cyan-300' : 'bg-slate-800'}`}
        >
          Simulator
        </button>
        <button
          onClick={() => setMode('ibm')}
          className={`rounded px-2 py-1 ${mode === 'ibm' ? 'bg-indigo-400/20 text-indigo-300' : 'bg-slate-800'}`}
        >
          IBM Quantum
        </button>
      </div>
      <div className="mt-4 rounded-lg bg-[#070d1d] p-3">
        <div className="mb-2 flex justify-between text-xs text-slate-300">
          <span>Wave Function Collapse</span>
          <span>{progress.toFixed(0)}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-800">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-400 to-cyan-300"
            animate={{ width: `${progress}%` }}
          />
        </div>
      </div>
      <div className="mt-3 rounded-lg bg-[#070d1d] p-3 text-xs text-slate-300">
        <p className="mb-1">Backend status: <span className="text-cyan-300">{backendInfo}</span></p>
        {result && (
          <p>
            measured_index=<span className="text-indigo-300">{result.measured_index}</span> |
            confidence=<span className="text-cyan-300"> {result.confidence}</span> |
            iterations=<span className="text-indigo-300"> {result.iterations}</span>
          </p>
        )}
        {warning && <p className="mt-2 text-amber-300">{warning}</p>}
      </div>
    </div>
  )
}

function LoadingCard() {
  return (
    <div className="rounded-2xl border border-[var(--panel-border)] bg-white/5 p-6 backdrop-blur-md">
      <div className="h-3 w-44 animate-pulse rounded bg-indigo-400/40" />
      <div className="mt-3 h-52 animate-pulse rounded-xl bg-slate-800/70" />
    </div>
  )
}

function App() {
  const [active, setActive] = useState('Dashboard')

  return (
    <div className="min-h-screen p-4 md:p-6">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-4 lg:grid-cols-[260px_1fr]">
        <aside className="rounded-2xl border border-[var(--panel-border)] bg-white/5 p-4 backdrop-blur-md">
          <h1 className="mb-6 text-lg font-bold text-cyan-300">Q-Search Control Deck</h1>
          <nav className="space-y-2">
            {navItems.map(({ label, icon: Icon }) => (
              <button
                key={label}
                onClick={() => setActive(label)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${
                  active === label
                    ? 'bg-indigo-500/30 text-cyan-200 shadow-[0_0_15px_rgba(111,92,255,0.55)]'
                    : 'text-slate-300 hover:bg-indigo-500/10'
                }`}
              >
                <Icon size={16} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </aside>

        <main className="space-y-4">
          <div className="rounded-2xl border border-[var(--panel-border)] bg-white/5 p-5 backdrop-blur-md">
            <p className="text-xs uppercase tracking-[0.25em] text-indigo-300">Novel Framework</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-100 md:text-3xl">
              Q-Search: Quantum Accelerated Search via Advanced Data Structures
            </h2>
            <p className="mt-2 max-w-4xl text-sm text-slate-300">
              Hybrid visualization, simulation, and analytics environment for studying quantum-enhanced indexing and amplitude amplification.
            </p>
          </div>

          <AnimatePresence mode="wait">
            <motion.section
              key={active}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28 }}
              className="grid grid-cols-1 gap-4 xl:grid-cols-[1.25fr_1fr]"
            >
              {active === 'Dashboard' && (
                <>
                  <QuantumStructureVisualizer />
                  <div className="space-y-4">
                    <SearchSimulation />
                    <StateMonitor />
                  </div>
                  <div className="xl:col-span-2">
                    <Suspense fallback={<LoadingCard />}>
                      <ComplexityMetrics />
                    </Suspense>
                  </div>
                </>
              )}

              {active === 'Structure Lab' && (
                <>
                  <QuantumStructureVisualizer />
                  <div className="rounded-2xl border border-[var(--panel-border)] bg-white/5 p-4 backdrop-blur-md">
                    <p className="mb-3 flex items-center gap-2 text-sm text-cyan-300">
                      <Sparkles size={15} />
                      Topology Controls
                    </p>
                    <div className="space-y-3 text-sm text-slate-300">
                      <p>Depth Layers: <span className="text-indigo-300">4</span></p>
                      <p>qRAM Buckets: <span className="text-indigo-300">256</span></p>
                      <p>Entangled Links: <span className="text-cyan-300">12 active</span></p>
                      <p className="rounded-lg bg-[#070d1d] p-3 text-xs text-slate-400">
                        Visual nodes represent superposed pointer states that collapse at read time.
                      </p>
                    </div>
                  </div>
                  <div className="xl:col-span-2">
                    <StateMonitor />
                  </div>
                </>
              )}

              {active === 'Search Simulator' && (
                <>
                  <SearchSimulation />
                  <div className="rounded-2xl border border-[var(--panel-border)] bg-white/5 p-4 backdrop-blur-md">
                    <p className="mb-3 flex items-center gap-2 text-sm text-cyan-300">
                      <Radar size={15} />
                      Iteration Telemetry
                    </p>
                    <div className="space-y-2 text-sm">
                      <p className="flex justify-between text-slate-300"><span>Oracle Calls</span><span className="text-cyan-300">~sqrt(N)</span></p>
                      <p className="flex justify-between text-slate-300"><span>Amplitude Gain</span><span className="text-indigo-300">+3.9 dB</span></p>
                      <p className="flex justify-between text-slate-300"><span>Collapse Confidence</span><span className="text-cyan-300">0.94</span></p>
                    </div>
                  </div>
                  <div className="xl:col-span-2">
                    <QuantumStructureVisualizer />
                  </div>
                </>
              )}

              {active === 'Performance Analytics' && (
                <>
                  <div className="xl:col-span-2">
                    <Suspense fallback={<LoadingCard />}>
                      <ComplexityMetrics />
                    </Suspense>
                  </div>
                  <StateMonitor />
                  <div className="rounded-2xl border border-[var(--panel-border)] bg-white/5 p-4 backdrop-blur-md">
                    <p className="mb-3 flex items-center gap-2 text-sm text-cyan-300">
                      <BarChart3 size={15} />
                      Runtime Notes
                    </p>
                    <p className="text-sm text-slate-300">
                      Quantum curve tracks sub-linear query growth, showing stronger advantage as index cardinality scales.
                    </p>
                  </div>
                </>
              )}
            </motion.section>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}

export default App
