import { useState, useEffect, type JSX } from 'react'
import * as Tabs from '@radix-ui/react-tabs'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts'
import {
  LogOut, BarChart2, Trophy, Settings,
  Clock, Flame, Zap, Shield
} from 'lucide-react'
import {
  FaTiktok, FaInstagram, FaYoutube, FaXTwitter, FaFacebookF,
  FaYinYang, FaSeedling, FaFire, FaTrophy, FaDumbbell, FaCircleCheck,
  FaFaceSmileBeam, FaBolt
} from 'react-icons/fa6'
import iconSrc from '../../icons/icon16.png'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import api from '../lib/api'
import { useAuth } from '../hooks/useAuth'

// ── Types ─────────────────────────────────────

interface WeekDay { date: string; total: number; byPlatform: Record<string, number> }
interface DayData  { date: string; byPlatform: Record<string, number> }

// ── Constants ─────────────────────────────────

const PLATFORMS: Record<string, { name: string; color: string; icon: JSX.Element }> = {
  tiktok:    { name: 'TikTok',      color: '#69C9D0', icon: <FaTiktok size={13}/> },
  instagram: { name: 'Instagram',   color: '#E1306C', icon: <FaInstagram size={13}/> },
  youtube:   { name: 'YT Shorts',   color: '#FF4444', icon: <FaYoutube size={13}/> },
  twitter:   { name: 'X (Twitter)', color: '#e2e8f0', icon: <FaXTwitter size={13}/> },
  facebook:  { name: 'Facebook',    color: '#4B9FE1', icon: <FaFacebookF size={13}/> },
}

const ACHIEVEMENTS = [
  { id: 'first_pause',  name: 'Zen Mode',          emoji: <FaYinYang />, desc: 'Aceptaste tu primera pausa',         xp: 50  },
  { id: 'streak_3',     name: 'Constante',          emoji: <FaSeedling />, desc: '3 días consecutivos bajo el límite', xp: 75  },
  { id: 'streak_7',     name: 'En llamas',          emoji: <FaFire />, desc: '7 días consecutivos',                xp: 150 },
  { id: 'streak_30',    name: 'Maestro Digital',    emoji: <FaTrophy />, desc: '30 días de racha',                   xp: 500 },
  { id: 'reduce_50',    name: 'Dueño de mi tiempo', emoji: <FaDumbbell />, desc: 'Redujiste tu promedio un 50%',       xp: 200 },
  { id: 'first_day',    name: 'Un buen día',        emoji: <FaCircleCheck />, desc: 'Primer día dentro del límite',       xp: 100 },
]

const DEFAULT_LIMITS: Record<string, number> = {
  tiktok: 20, instagram: 30, youtube: 15, twitter: 25, facebook: 20,
}

const DAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

// ── Custom chart tooltip ──────────────────────

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl px-3 py-2 text-xs shadow-xl"
      style={{ background: '#161622', border: '1px solid rgba(255,255,255,0.08)', color: '#f0f0fa' }}>
      <p className="font-semibold mb-1" style={{ color: 'rgba(240,240,250,0.5)' }}>{label}</p>
      <p style={{ color: '#c8f135' }}>{payload[0].value} min</p>
    </div>
  )
}

// ── Main Dashboard ────────────────────────────

export default function Dashboard() {
  const { user, logout } = useAuth()
  const [semanal, setSemanal]           = useState<WeekDay[]>([])
  const [diario, setDiario]             = useState<DayData>({ date: '', byPlatform: {} })
  const [achievements, setAchievements] = useState<Record<string, string>>({})
  const [activeTab, setActiveTab]       = useState('stats')
  const [loading, setLoading]           = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [w, d, a] = await Promise.all([
          api.get('/stats/semanal'),
          api.get('/stats/diario'),
          api.get('/users/achievements'),
        ])
        setSemanal(w.data)
        setDiario(d.data)
        setAchievements(a.data.unlocked || {})
      } catch (e) { console.error(e) }
      setLoading(false)
    }
    load()
  }, [])

  const totalWeek     = semanal.reduce((a, d) => a + d.total, 0)
  const todayTotal    = Object.values(diario.byPlatform || {}).reduce((a: any, b: any) => a + b, 0) as number
  const avgDaily      = semanal.length ? totalWeek / semanal.length : 0
  const todayVsAvg    = avgDaily > 0 ? Math.round(((todayTotal - avgDaily) / avgDaily) * 100) : 0
  const unlockedXP    = ACHIEVEMENTS.filter(a => achievements[a.id]).reduce((s, a) => s + a.xp, 0)
  const unlockedCount = Object.keys(achievements).length

  const chartData = semanal.map((d, i) => ({
    day: DAYS[i], min: d.total, isToday: i === semanal.length - 1,
  }))

  const stackedData = semanal.map((d, i) => {
    const row: any = { day: DAYS[i] }
    Object.entries(d.byPlatform || {}).forEach(([pid, v]) => { row[pid] = Math.round(v as number) })
    return row
  })

  return (
    <div style={{ minHeight: '100vh', background: '#080810', fontFamily: "'DM Sans', sans-serif" }}>

      {/* Topbar */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 50,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '12px 24px',
        background: 'rgba(8,8,16,0.85)', backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 10,
            background: '#c8f135', color: '#080810',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 15, overflow: 'hidden'
          }}>
            <img src={iconSrc} alt="OyeComoVa" style={{ width: 16, height: 16 }} />
          </div>
          <span style={{ fontFamily: "'Syne', sans-serif", fontSize: 16, fontWeight: 800, letterSpacing: '-0.02em', color: '#f0f0fa' }}>
            OyeComoVa
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px',
            borderRadius: 10, background: '#0f0f1a', border: '1px solid rgba(255,255,255,0.06)',
          }}>
            <div style={{
              width: 22, height: 22, borderRadius: '50%',
              background: '#c8f135', color: '#080810',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 800,
            }}>
              {(user?.name || user?.email || 'U')[0].toUpperCase()}
            </div>
            <span style={{ fontSize: 12, color: 'rgba(240,240,250,0.7)' }}>
              {user?.name || user?.email}
            </span>
          </div>
          <button onClick={logout} style={{
            padding: 8, borderRadius: 8, border: 'none', background: 'transparent',
            color: 'rgba(240,240,250,0.35)', cursor: 'pointer',
          }}>
            <LogOut size={14} />
          </button>
        </div>
      </header>

      <main style={{ maxWidth: 960, margin: '0 auto', padding: '32px 24px' }}>

        {/* KPI Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 32 }}>
          {[
            { icon: <Clock size={13}/>, label: 'Esta semana', value: Math.round(totalWeek), unit: 'min', color: '#c8f135', sub: `~${Math.round(avgDaily)} min/día` },
            { icon: <BarChart2 size={13}/>, label: 'Hoy', value: Math.round(todayTotal), unit: 'min', color: '#c8f135', sub: todayVsAvg !== 0 ? `${todayVsAvg > 0 ? '' : ''}` : 'Sin sesiones hoy', subColor: todayVsAvg > 10 ? '#ff5e5e' : todayVsAvg < -10 ? '#4ecdc4' : undefined },
            { icon: <Flame size={13}/>, label: 'Logros', value: unlockedCount, unit: `/${ACHIEVEMENTS.length}`, color: '#a78bfa', sub: `${unlockedXP} XP ganados` },
            { icon: <Zap size={13}/>, label: 'Plataformas hoy', value: Object.keys(diario.byPlatform || {}).length, unit: '', color: '#4ecdc4', sub: Object.keys(diario.byPlatform || {}).map(p => PLATFORMS[p]?.name || p).join(', ') || 'Ninguna' },
          ].map(({ icon, label, value, unit, color, sub, subColor }) => (
            <Card key={label} style={{ background: '#0f0f1a', border: '1px solid rgba(255,255,255,0.06)' }}>
              <CardContent style={{ padding: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12, color: 'rgba(240,240,250,0.4)' }}>
                  {icon}
                  <span style={{ fontSize: 11, fontWeight: 500 }}>{label}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 3, marginBottom: 4 }}>
                  <span style={{ fontFamily: "'Syne', sans-serif", fontSize: 26, fontWeight: 800, color, lineHeight: 1 }}>{value}</span>
                  <span style={{ fontSize: 11, color: 'rgba(240,240,250,0.3)' }}>{unit}</span>
                </div>
                <p style={{ fontSize: 11, color: subColor || 'rgba(240,240,250,0.35)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sub}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tabs */}
        <Tabs.Root value={activeTab} onValueChange={setActiveTab}>
          <Tabs.List style={{
            display: 'inline-flex', gap: 4, marginBottom: 24, padding: 4,
            borderRadius: 12, background: '#0f0f1a', border: '1px solid rgba(255,255,255,0.06)',
          }}>
            {[
              { value: 'stats',  label: 'Estadísticas', icon: <BarChart2 size={13}/> },
              { value: 'logros', label: 'Logros',        icon: <Trophy size={13}/> },
              { value: 'config', label: 'Configuración', icon: <Settings size={13}/> },
            ].map(tab => (
              <Tabs.Trigger key={tab.value} value={tab.value} style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '8px 16px', borderRadius: 9, border: 'none', cursor: 'pointer',
                fontSize: 12, fontWeight: 600, transition: 'all 0.15s', outline: 'none',
                background: activeTab === tab.value ? '#161622' : 'transparent',
                color: activeTab === tab.value ? '#f0f0fa' : 'rgba(240,240,250,0.4)',
                boxShadow: activeTab === tab.value ? '0 1px 4px rgba(0,0,0,0.5)' : 'none',
              }}>
                {tab.icon}{tab.label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>

          {/* STATS TAB */}
          <Tabs.Content value="stats">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

              {/* Area chart */}
              <Card style={{ background: '#0f0f1a', border: '1px solid rgba(255,255,255,0.06)' }}>
                <CardHeader style={{ paddingBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <CardTitle style={{ fontFamily: "'Syne', sans-serif", fontSize: 16, fontWeight: 800, color: '#f0f0fa' }}>
                        Uso semanal
                      </CardTitle>
                      <p style={{ fontSize: 11, color: 'rgba(240,240,250,0.4)', marginTop: 2 }}>Minutos de scrolling por día</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontFamily: "'Syne', sans-serif", fontSize: 24, fontWeight: 800, color: '#c8f135', lineHeight: 1 }}>{Math.round(totalWeek)}</p>
                      <p style={{ fontSize: 11, color: 'rgba(240,240,250,0.4)' }}>min totales</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent style={{ paddingTop: 4, paddingBottom: 16 }}>
                  {loading ? (
                    <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(240,240,250,0.3)', fontSize: 13 }}>Cargando...</div>
                  ) : (
                    <ResponsiveContainer width="100%" height={200}>
                      <AreaChart data={chartData} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
                        <defs>
                          <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%"   stopColor="#c8f135" stopOpacity={0.2} />
                            <stop offset="100%" stopColor="#c8f135" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'rgba(240,240,250,0.35)', fontSize: 11 }} />
                        <YAxis hide />
                        <Tooltip content={<ChartTooltip />} />
                        <Area type="monotone" dataKey="min" stroke="#c8f135" strokeWidth={2} fill="url(#ag)"
                          dot={(props: any) => {
                            const { cx, cy, payload } = props
                            return payload.isToday
                              ? <circle key={`dot-${cx}`} cx={cx} cy={cy} r={5} fill="#c8f135" stroke="#080810" strokeWidth={2} />
                              : <circle key={`dot-${cx}`} cx={cx} cy={cy} r={3} fill="#c8f135" opacity={0.4} />
                          }}
                          activeDot={{ r: 6, fill: '#c8f135', stroke: '#080810', strokeWidth: 2 }}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>

              {/* Platform breakdown */}
              <Card style={{ background: '#0f0f1a', border: '1px solid rgba(255,255,255,0.06)' }}>
                <CardHeader>
                  <CardTitle style={{ fontFamily: "'Syne', sans-serif", fontSize: 16, fontWeight: 800, color: '#f0f0fa' }}>Por plataforma hoy</CardTitle>
                </CardHeader>
                <CardContent>
                  {Object.entries(diario.byPlatform || {}).length === 0 ? (
                    <div style={{ padding: '32px 0', textAlign: 'center' }}>
                      <p style={{ fontSize: 28, marginBottom: 8, display: 'flex', justifyContent: 'center', color: '#f0f0fa' }}>
                        <FaFaceSmileBeam />
                      </p>
                      <p style={{ fontSize: 13, color: 'rgba(240,240,250,0.4)' }}>Sin actividad registrada hoy</p>
                      <p style={{ fontSize: 11, color: 'rgba(240,240,250,0.25)', marginTop: 4 }}>Abre TikTok o Instagram para empezar</p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                      {Object.entries(diario.byPlatform || {})
                        .sort((a: any, b: any) => b[1] - a[1])
                        .map(([pid, mins]: any) => {
                          const p = PLATFORMS[pid]
                          const pct = Math.round((mins / (todayTotal || 1)) * 100)
                          return (
                            <div key={pid}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                  <div style={{ width: 28, height: 28, borderRadius: 8, background: '#161622', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: p?.color }}>
                                    {p?.icon}
                                  </div>
                                  <span style={{ fontSize: 13, fontWeight: 500, color: '#f0f0fa' }}>{p?.name || pid}</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <span style={{ fontSize: 11, color: 'rgba(240,240,250,0.4)' }}>{Math.round(mins)} min</span>
                                  <Badge variant="outline" style={{ fontSize: 10, fontWeight: 700, background: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.08)', color: 'rgba(240,240,250,0.6)', padding: '2px 7px' }}>
                                    {pct}%
                                  </Badge>
                                </div>
                              </div>
                              <div style={{ height: 6, borderRadius: 3, overflow: 'hidden', background: 'rgba(255,255,255,0.05)' }}>
                                <div style={{ height: '100%', borderRadius: 3, width: `${pct}%`, background: p?.color || '#a78bfa', transition: 'width 0.7s ease' }} />
                              </div>
                            </div>
                          )
                        })}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Stacked bar chart */}
              {semanal.length > 0 && (
                <Card style={{ background: '#0f0f1a', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <CardHeader>
                    <CardTitle style={{ fontFamily: "'Syne', sans-serif", fontSize: 16, fontWeight: 800, color: '#f0f0fa' }}>Desglose semanal</CardTitle>
                    <p style={{ fontSize: 11, color: 'rgba(240,240,250,0.4)', marginTop: 2 }}>Por plataforma cada día</p>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={160}>
                      <BarChart data={stackedData} barSize={20} barGap={2}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'rgba(240,240,250,0.35)', fontSize: 11 }} />
                        <YAxis hide />
                        <Tooltip content={<ChartTooltip />} />
                        {Object.entries(PLATFORMS).map(([pid, p], i, arr) => (
                          <Bar key={pid} dataKey={pid} stackId="s" fill={p.color} fillOpacity={0.8}
                            radius={i === arr.length - 1 ? [3, 3, 0, 0] : [0, 0, 0, 0]} />
                        ))}
                      </BarChart>
                    </ResponsiveContainer>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 12 }}>
                      {Object.entries(PLATFORMS).map(([pid, p]) => (
                        <div key={pid} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <div style={{ width: 10, height: 10, borderRadius: 3, background: p.color }} />
                          <span style={{ fontSize: 11, color: 'rgba(240,240,250,0.4)' }}>{p.name}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </Tabs.Content>

          {/* LOGROS TAB */}
          <Tabs.Content value="logros">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

              {/* XP Banner */}
              <div style={{
                borderRadius: 16, padding: '20px 24px',
                display: 'flex', alignItems: 'center', gap: 20,
                background: 'linear-gradient(135deg, rgba(200,241,53,0.07), rgba(123,94,167,0.07))',
                border: '1px solid rgba(200,241,53,0.12)',
              }}>
                <div style={{
                  width: 52, height: 52, borderRadius: 16, flexShrink: 0,
                  background: 'linear-gradient(135deg, #7c3aed, #a78bfa)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 22, boxShadow: '0 8px 24px rgba(123,94,167,0.3)',
                }}>
                  <FaBolt color="#f0f0fa" />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontFamily: "'Syne', sans-serif", fontSize: 17, fontWeight: 800, color: '#f0f0fa', marginBottom: 2 }}>
                    {unlockedCount} de {ACHIEVEMENTS.length} logros desbloqueados
                  </p>
                  <p style={{ fontSize: 12, color: 'rgba(240,240,250,0.5)', marginBottom: 8 }}>
                    {ACHIEVEMENTS.length - unlockedCount} por desbloquear
                  </p>
                  <Progress value={(unlockedCount / ACHIEVEMENTS.length) * 100}
                    style={{ height: 6, background: 'rgba(255,255,255,0.08)' }} />
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <p style={{ fontFamily: "'Syne', sans-serif", fontSize: 28, fontWeight: 800, color: '#c8f135', lineHeight: 1 }}>{unlockedXP}</p>
                  <p style={{ fontSize: 11, color: 'rgba(240,240,250,0.4)', marginTop: 2 }}>XP ganados</p>
                </div>
              </div>

              {/* Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {[...ACHIEVEMENTS]
                  .sort((a, b) => (achievements[b.id] ? 1 : 0) - (achievements[a.id] ? 1 : 0))
                  .map(a => {
                    const unlocked = !!achievements[a.id]
                    const date = achievements[a.id]
                    return (
                      <Card key={a.id} style={{
                        background: unlocked ? 'rgba(200,241,53,0.04)' : '#0f0f1a',
                        border: `1px solid ${unlocked ? 'rgba(200,241,53,0.14)' : 'rgba(255,255,255,0.06)'}`,
                        opacity: unlocked ? 1 : 0.4,
                        filter: unlocked ? 'none' : 'grayscale(1)',
                        transition: 'all 0.2s',
                      }}>
                        <CardContent style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div style={{
                            width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                            background: '#080810', border: '1px solid rgba(255,255,255,0.08)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22,
                          }}>{a.emoji}</div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                              <p style={{ fontFamily: "'Syne', sans-serif", fontSize: 12, fontWeight: 700, color: '#f0f0fa' }}>{a.name}</p>
                              {unlocked && (
                                <Badge style={{ fontSize: 9, padding: '1px 5px', background: 'rgba(200,241,53,0.1)', color: '#c8f135', border: '1px solid rgba(200,241,53,0.2)' }}>✓</Badge>
                              )}
                            </div>
                            <p style={{ fontSize: 10, color: 'rgba(240,240,250,0.4)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.desc}</p>
                            {unlocked && date && (
                              <p style={{ fontSize: 10, color: 'rgba(200,241,53,0.5)', marginTop: 2 }}>
                                {new Date(date).toLocaleDateString('es', { day: 'numeric', month: 'short' })}
                              </p>
                            )}
                          </div>
                          <span style={{
                            fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 8, flexShrink: 0,
                            background: unlocked ? 'rgba(200,241,53,0.1)' : 'rgba(255,255,255,0.04)',
                            color: unlocked ? '#c8f135' : 'rgba(240,240,250,0.3)',
                            border: `1px solid ${unlocked ? 'rgba(200,241,53,0.15)' : 'rgba(255,255,255,0.06)'}`,
                          }}>+{a.xp} XP</span>
                        </CardContent>
                      </Card>
                    )
                  })}
              </div>
            </div>
          </Tabs.Content>

          {/* CONFIG TAB */}
          <Tabs.Content value="config">
            <ConfigTab />
          </Tabs.Content>

        </Tabs.Root>
      </main>
    </div>
  )
}

// ── Config Tab ────────────────────────────────

function ConfigTab() {
  const [limits, setLimits]   = useState(DEFAULT_LIMITS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving]   = useState(false)
  const [saved, setSaved]     = useState(false)

  useEffect(() => {
    api.get('/sessions/config')
      .then(r => setLimits({ ...DEFAULT_LIMITS, ...r.data.limits }))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  async function handleSave() {
    setSaving(true)
    try {
      await api.put('/sessions/config', { limits })
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch {}
    setSaving(false)
  }

  if (loading) {
    return (
      <Card style={{ background: '#0f0f1a', border: '1px solid rgba(255,255,255,0.06)' }}>
        <CardContent style={{ padding: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontSize: 13, color: 'rgba(240,240,250,0.4)' }}>Cargando configuración...</span>
        </CardContent>
      </Card>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Card style={{ background: '#0f0f1a', border: '1px solid rgba(255,255,255,0.06)' }}>
        <CardHeader>
          <CardTitle style={{ fontFamily: "'Syne', sans-serif", fontSize: 16, fontWeight: 800, color: '#f0f0fa' }}>
            Límites diarios
          </CardTitle>
          <p style={{ fontSize: 11, color: 'rgba(240,240,250,0.4)', marginTop: 2 }}>
            Se sincronizan con tu extensión al guardar
          </p>
        </CardHeader>
        <CardContent style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {Object.entries(PLATFORMS).map(([pid, p]) => {
            const current = limits[pid] || DEFAULT_LIMITS[pid]
            const pct = Math.min((current / 60) * 100, 100)
            const limitColor = current <= 15 ? '#c8f135' : current <= 30 ? '#ffb347' : '#ff5e5e'
            return (
              <div key={pid} style={{
                padding: '14px 16px', borderRadius: 12,
                background: '#161622', border: '1px solid rgba(255,255,255,0.06)',
                display: 'flex', alignItems: 'center', gap: 12,
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                  background: '#080810', border: '1px solid rgba(255,255,255,0.08)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: p.color,
                }}>{p.icon}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: 13, fontWeight: 500, color: '#f0f0fa' }}>{p.name}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: limitColor }}>{current} min</span>
                  </div>
                  <div style={{ height: 4, borderRadius: 2, overflow: 'hidden', background: 'rgba(255,255,255,0.06)' }}>
                    <div style={{ height: '100%', borderRadius: 2, width: `${pct}%`, background: p.color, opacity: 0.6, transition: 'width 0.3s' }} />
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                  <button onClick={() => setLimits(prev => ({ ...prev, [pid]: Math.max(1, (prev[pid] || 20) - 5) }))}
                    style={{ width: 28, height: 28, borderRadius: 8, border: '1px solid rgba(255,255,255,0.08)', background: '#080810', color: 'rgba(240,240,250,0.6)', cursor: 'pointer', fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    −
                  </button>
                  <input type="number" min={1} max={480} value={current}
                    onChange={e => setLimits(prev => ({ ...prev, [pid]: parseInt(e.target.value) || 1 }))}
                    style={{ width: 48, textAlign: 'center', fontSize: 12, fontWeight: 700, background: '#080810', border: '1px solid rgba(255,255,255,0.08)', color: '#f0f0fa', borderRadius: 8, padding: '4px 0', outline: 'none' }}
                    onFocus={e => e.target.style.borderColor = '#c8f135'}
                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.08)'}
                  />
                  <button onClick={() => setLimits(prev => ({ ...prev, [pid]: Math.min(480, (prev[pid] || 20) + 5) }))}
                    style={{ width: 28, height: 28, borderRadius: 8, border: '1px solid rgba(255,255,255,0.08)', background: '#080810', color: 'rgba(240,240,250,0.6)', cursor: 'pointer', fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    +
                  </button>
                </div>
              </div>
            )
          })}
          <button onClick={handleSave} disabled={saving} style={{
            width: '100%', marginTop: 8, padding: '12px 0', borderRadius: 12, border: 'none', cursor: saving ? 'not-allowed' : 'pointer',
            fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 700, transition: 'all 0.2s',
            background: saved ? 'rgba(200,241,53,0.12)' : '#c8f135',
            color: saved ? '#c8f135' : '#080810',
            outline: saved ? '1px solid rgba(200,241,53,0.25)' : 'none',
            opacity: saving ? 0.7 : 1,
          }}>
            {saving ? 'Guardando...' : saved ? '✓ Límites guardados' : 'Guardar límites'}
          </button>
        </CardContent>
      </Card>

      <div style={{
        borderRadius: 12, padding: '14px 16px',
        display: 'flex', alignItems: 'flex-start', gap: 10,
        background: 'rgba(200,241,53,0.04)', border: '1px solid rgba(200,241,53,0.1)',
      }}>
        <Shield size={14} style={{ color: '#c8f135', flexShrink: 0, marginTop: 1 }} />
        <p style={{ fontSize: 11, color: 'rgba(240,240,250,0.5)', lineHeight: 1.6 }}>
          Para que los límites apliquen en la extensión, asegúrate de tener sesión iniciada en la pestaña{' '}
          <b style={{ color: 'rgba(240,240,250,0.8)' }}>Cuenta</b> de la extensión de Chrome.
        </p>
      </div>
    </div>
  )
}