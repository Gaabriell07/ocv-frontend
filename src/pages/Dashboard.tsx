import { useState, useEffect } from 'react'
import * as Tabs from '@radix-ui/react-tabs'
import { LogOut, BarChart2, Trophy, Settings, TrendingDown } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import api from '../lib/api'
import { useAuth } from '../hooks/useAuth'

import { FaTiktok, FaInstagram, FaYoutube, FaXTwitter, FaUsers, FaSpa, FaSeedling, FaFire, FaTrophy, FaDumbbell, FaCircleCheck, FaHandSparkles } from 'react-icons/fa6'

const PLATFORMS: Record<string, {name:string, color:string}> = {
  tiktok:    { name:'TikTok',      color:'#69C9D0' },
  instagram: { name:'Instagram',   color:'#E1306C' },
  youtube:   { name:'YT Shorts',   color:'#FF0000' },
  twitter:   { name:'X (Twitter)', color:'#1DA1F2' },
  facebook:  { name:'Facebook',    color:'#1877F2' },
}

const ACHIEVEMENTS = [
  {id:'first_pause',  name:'Zen Mode',          icon:<FaSpa />, desc:'Aceptaste tu primera pausa',         xp:50},
  {id:'streak_3',     name:'Constante',          icon:<FaSeedling />, desc:'3 días consecutivos bajo el límite', xp:75},
  {id:'streak_7',     name:'En llamas',          icon:<FaFire />, desc:'7 días consecutivos',                xp:150},
  {id:'streak_30',    name:'Maestro Digital',    icon:<FaTrophy />, desc:'30 días de racha',                   xp:500},
  {id:'reduce_50',    name:'Dueño de mi tiempo', icon:<FaDumbbell />, desc:'Redujiste tu promedio un 50%',       xp:200},
  {id:'first_day',    name:'Un buen día',        icon:<FaCircleCheck />, desc:'Primer día dentro del límite',       xp:100},
]

const DAYS = ['L','M','X','J','V','S','D']

export default function Dashboard() {
  const { user, logout } = useAuth()
  const [semanal, setSemanal]   = useState<any[]>([])
  const [diario, setDiario]     = useState<any>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [w, t] = await Promise.all([
          api.get('/stats/semanal'),
          api.get('/stats/diario'),
        ])
        setSemanal(w.data)
        setDiario(t.data)
      } catch {}
      setLoading(false)
    }
    load()
  }, [])

  const totalWeek = semanal.reduce((a, d) => a + d.total, 0)
  const todayTotal = Object.values(diario.byPlatform || {}).reduce((a: any, b: any) => a + b, 0) as number

  const chartData = semanal.map((d, i) => ({
    day: DAYS[i],
    min: d.total,
    isToday: i === semanal.length - 1,
  }))

  return (
    <div className="min-h-screen" style={{background:'var(--bg)'}}>

      {/* Topbar */}
      <div className="flex items-center justify-between px-6 py-4 border-b" style={{borderColor:'var(--border)', background:'var(--surface)'}}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm" style={{background:'var(--lime)'}}><FaHandSparkles /></div>
          <span className="font-display text-base font-extrabold tracking-tight">OyeComoVa</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm" style={{color:'var(--muted)'}}>{user?.name || user?.email}</span>
          <button onClick={logout} className="p-2 rounded-lg transition-all hover:opacity-70" style={{color:'var(--muted)'}}>
            <LogOut size={15} />
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">

        {/* Hero stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { icon: <BarChart2 size={16}/>, label:'Total esta semana', value: `${Math.round(totalWeek)} min` },
            { icon: <TrendingDown size={16}/>, label:'Hoy', value: `${Math.round(todayTotal as number)} min` },
            { icon: <Trophy size={16}/>, label:'Plataformas', value: Object.keys(diario.byPlatform || {}).length },
          ].map(({icon, label, value}) => (
            <div key={label} className="rounded-xl p-4" style={{background:'var(--surface)', border:'1px solid var(--border)'}}>
              <div className="mb-2" style={{color:'var(--muted)'}}>{icon}</div>
              <div className="font-display text-2xl font-extrabold" style={{color:'var(--lime)'}}>{value}</div>
              <div className="text-xs mt-1" style={{color:'var(--muted)'}}>{label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <Tabs.Root defaultValue="stats">
          <Tabs.List className="flex gap-1 mb-6 p-1 rounded-xl" style={{background:'var(--surface)'}}>
            {[
              {value:'stats',  label:'Estadísticas', icon:<BarChart2 size={14}/>},
              {value:'logros', label:'Logros',        icon:<Trophy size={14}/>},
              {value:'config', label:'Configuración', icon:<Settings size={14}/>},
            ].map(tab => (
              <Tabs.Trigger key={tab.value} value={tab.value}
                className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all"
                style={{color:'var(--muted)'}}
                data-state-active-style="background:var(--surface2);color:var(--text)"
              >
                {tab.icon}{tab.label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>

          {/* Stats tab */}
          <Tabs.Content value="stats">
            <div className="rounded-xl p-6 mb-4" style={{background:'var(--surface)', border:'1px solid var(--border)'}}>
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-semibold uppercase tracking-wider" style={{color:'var(--muted)'}}>Minutos por día</p>
                <span className="text-xs" style={{color:'var(--muted)'}}>Total: <b style={{color:'var(--text)'}}>{Math.round(totalWeek)} min</b></span>
              </div>
              {loading ? (
                <div className="h-48 flex items-center justify-center text-sm" style={{color:'var(--muted)'}}>Cargando...</div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={chartData} barSize={28}>
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill:'rgba(240,240,250,0.4)', fontSize:11}}/>
                    <YAxis hide />
                    <Tooltip
                      contentStyle={{background:'var(--surface2)', border:'1px solid var(--border)', borderRadius:8, fontSize:12}}
                      labelStyle={{color:'var(--text)'}}
                      formatter={(v: any) => [`${v} min`, '']}
                    />
                    <Bar dataKey="min" radius={[4,4,0,0]}>
                      {chartData.map((d, i) => (
                        <Cell key={i} fill={d.isToday ? '#c8f135' : 'rgba(200,241,53,0.2)'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Platform breakdown */}
            <div className="rounded-xl p-6" style={{background:'var(--surface)', border:'1px solid var(--border)'}}>
              <p className="text-xs font-semibold uppercase tracking-wider mb-4" style={{color:'var(--muted)'}}>Por plataforma hoy</p>
              {Object.entries(diario.byPlatform || {}).length === 0 ? (
                <p className="text-sm text-center py-4" style={{color:'var(--muted)'}}>Sin datos de hoy todavía</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {Object.entries(diario.byPlatform || {})
                    .sort((a: any, b: any) => b[1] - a[1])
                    .map(([pid, mins]: any) => {
                      const p = PLATFORMS[pid]
                      const total = todayTotal || 1
                      const pct = Math.round((mins / total) * 100)
                      return (
                        <div key={pid} className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs flex-shrink-0" style={{background:'var(--bg)', border:'1px solid var(--border)'}}>
                            {pid === 'tiktok' ? <FaTiktok /> : pid === 'instagram' ? <FaInstagram /> : pid === 'youtube' ? <FaYoutube /> : pid === 'twitter' ? <FaXTwitter /> : <FaUsers />}
                          </div>
                          <div className="flex-1">
                            <div className="flex justify-between text-xs mb-1">
                              <span className="font-medium">{p?.name || pid}</span>
                              <span style={{color:'var(--muted)'}}>{Math.round(mins)} min</span>
                            </div>
                            <div className="h-1 rounded-full overflow-hidden" style={{background:'rgba(255,255,255,0.05)'}}>
                              <div className="h-full rounded-full transition-all" style={{width:`${pct}%`, background: p?.color || 'var(--purple)'}} />
                            </div>
                          </div>
                          <span className="text-xs font-bold w-8 text-right" style={{color:'var(--muted)'}}>{pct}%</span>
                        </div>
                      )
                    })}
                </div>
              )}
            </div>
          </Tabs.Content>

          {/* Logros tab */}
          <Tabs.Content value="logros">
            <div className="rounded-xl p-6 mb-4" style={{background:'var(--surface)', border:'1px solid var(--border)'}}>
              <p className="text-xs font-semibold uppercase tracking-wider mb-4" style={{color:'var(--muted)'}}>Logros desbloqueables</p>
              <div className="flex flex-col gap-3">
                {ACHIEVEMENTS.map(a => (
                  <div key={a.id} className="flex items-center gap-3 p-3 rounded-xl" style={{background:'var(--surface2)', border:'1px solid var(--border)'}}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0" style={{background:'var(--bg)', border:'1px solid var(--border)'}}>
                      {a.icon}
                    </div>
                    <div className="flex-1">
                      <div className="font-display text-sm font-bold">{a.name}</div>
                      <div className="text-xs mt-0.5" style={{color:'var(--muted)'}}>{a.desc}</div>
                    </div>
                    <span className="text-xs font-bold px-2 py-1 rounded-lg" style={{background:'rgba(200,241,53,.1)', color:'var(--lime)', border:'1px solid rgba(200,241,53,.15)'}}>
                      +{a.xp} XP
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Tabs.Content>

          {/* Config tab */}
          <Tabs.Content value="config">
            <ConfigTab />
          </Tabs.Content>
        </Tabs.Root>
      </div>
    </div>
  )
}

// ── Config Tab ────────────────────────────────

const DEFAULT_LIMITS: Record<string, number> = {
  tiktok: 20, instagram: 30, youtube: 15, twitter: 25, facebook: 20
}

function ConfigTab() {
  const [limits, setLimits] = useState(DEFAULT_LIMITS)
  const [saved, setSaved] = useState(false)

  async function handleSave() {
    try {
      await Promise.all(
        Object.entries(limits).map(([pid, limit]) =>
          api.post('/sessions', { platform: pid, minutes: 0, date: new Date().toISOString().slice(0,10) })
            .catch(() => {})
        )
      )
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch {}
  }

  return (
    <div className="rounded-xl p-6" style={{background:'var(--surface)', border:'1px solid var(--border)'}}>
      <p className="text-xs font-semibold uppercase tracking-wider mb-4" style={{color:'var(--muted)'}}>Límites diarios por plataforma</p>
      <div className="flex flex-col gap-3">
        {Object.entries(PLATFORMS).map(([pid, p]) => (
          <div key={pid} className="flex items-center gap-3 p-3 rounded-xl" style={{background:'var(--surface2)', border:'1px solid var(--border)'}}>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm flex-shrink-0" style={{background:'var(--bg)', border:'1px solid var(--border)'}}>
              {pid === 'tiktok' ? <FaTiktok /> : pid === 'instagram' ? <FaInstagram /> : pid === 'youtube' ? <FaYoutube /> : pid === 'twitter' ? <FaXTwitter /> : <FaUsers />}
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium">{p.name}</div>
              <div className="text-xs" style={{color:'var(--muted)'}}>minutos diarios</div>
            </div>
            <input
              type="number" min={1} max={480}
              value={limits[pid]}
              onChange={e => setLimits(prev => ({...prev, [pid]: parseInt(e.target.value)||1}))}
              className="w-16 text-center rounded-lg py-1.5 text-sm font-bold outline-none transition-all"
              style={{background:'var(--bg)', border:'1px solid var(--border)', color:'var(--text)'}}
              onFocus={e => e.target.style.borderColor='var(--lime)'}
              onBlur={e => e.target.style.borderColor='var(--border)'}
            />
            <span className="text-xs" style={{color:'var(--muted)'}}>min</span>
          </div>
        ))}
      </div>
      <button onClick={handleSave}
        className="w-full mt-4 py-2.5 rounded-lg text-sm font-bold transition-all"
        style={{background: saved ? 'rgba(200,241,53,.2)' : 'var(--lime)', color: saved ? 'var(--lime)' : '#080810', border: saved ? '1px solid rgba(200,241,53,.3)' : 'none'}}>
        {saved ? '✓ Guardado' : 'Guardar límites'}
      </button>
    </div>
  )
}