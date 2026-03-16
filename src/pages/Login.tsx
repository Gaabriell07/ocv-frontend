import { useState } from 'react'
import api from '../lib/api'
import iconSrc from '../../icons/icon16.png'

export default function Login() {
  const [tab, setTab] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit() {
    if (!email || !password) return setError('Completa todos los campos')
    setLoading(true)
    setError('')
    try {
      const endpoint = tab === 'login' ? '/auth/login' : '/auth/register'
      const body = tab === 'login' ? { email, password } : { email, password, name }
      const { data } = await api.post(endpoint, body)
      localStorage.setItem('ocv_token', data.token)
      localStorage.setItem('ocv_user', JSON.stringify(data.user))
      window.location.href = '/'
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al conectar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{background:'var(--bg)'}}>
      <div className="w-full max-w-sm">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4" style={{background:'var(--lime)', overflow: 'hidden'}}>
            <img src={iconSrc} alt="OyeComoVa" style={{width: 24, height: 24}} />
          </div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight">OyeComoVa</h1>
          <p className="text-sm mt-1" style={{color:'var(--muted)'}}>Recupera el control de tu tiempo digital</p>
        </div>

        {/* Card */}
        <div className="rounded-xl p-6" style={{background:'var(--surface)', border:'1px solid var(--border)'}}>

          {/* Tabs */}
          <div className="flex rounded-lg p-1 mb-6 gap-1" style={{background:'var(--bg)'}}>
            {(['login','register'] as const).map(t => (
              <button key={t} onClick={() => setTab(t)}
                className="flex-1 py-2 rounded-md text-xs font-semibold transition-all"
                style={{
                  background: tab === t ? 'var(--surface2)' : 'transparent',
                  color: tab === t ? 'var(--text)' : 'var(--muted)',
                }}>
                {t === 'login' ? 'Iniciar sesión' : 'Registrarse'}
              </button>
            ))}
          </div>

          {/* Fields */}
          <div className="flex flex-col gap-3">
            {tab === 'register' && (
              <input
                type="text" placeholder="Nombre"
                value={name} onChange={e => setName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-all"
                style={{background:'var(--bg)', border:'1px solid var(--border)', color:'var(--text)'}}
                onFocus={e => e.target.style.borderColor='var(--lime)'}
                onBlur={e => e.target.style.borderColor='var(--border)'}
              />
            )}
            <input
              type="email" placeholder="Email"
              value={email} onChange={e => setEmail(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-all"
              style={{background:'var(--bg)', border:'1px solid var(--border)', color:'var(--text)'}}
              onFocus={e => e.target.style.borderColor='var(--lime)'}
              onBlur={e => e.target.style.borderColor='var(--border)'}
            />
            <input
              type="password" placeholder="Contraseña"
              value={password} onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              className="w-full px-3 py-2.5 rounded-lg text-sm outline-none transition-all"
              style={{background:'var(--bg)', border:'1px solid var(--border)', color:'var(--text)'}}
              onFocus={e => e.target.style.borderColor='var(--lime)'}
              onBlur={e => e.target.style.borderColor='var(--border)'}
            />

            {error && (
              <div className="text-xs px-3 py-2 rounded-lg" style={{background:'rgba(255,94,94,.1)', color:'var(--red)', border:'1px solid rgba(255,94,94,.2)'}}>
                {error}
              </div>
            )}

            <button onClick={handleSubmit} disabled={loading}
              className="w-full py-2.5 rounded-lg text-sm font-bold transition-all mt-1"
              style={{background:'var(--lime)', color:'#080810', opacity: loading ? 0.7 : 1}}>
              {loading ? 'Cargando...' : tab === 'login' ? 'Entrar' : 'Crear cuenta'}
            </button>
          </div>
        </div>

        <p className="text-center text-xs mt-4" style={{color:'var(--muted)'}}>
          Instala la extensión de Chrome para empezar a trackear
        </p>
      </div>
    </div>
  )
}