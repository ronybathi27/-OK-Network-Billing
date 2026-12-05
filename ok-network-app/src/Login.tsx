
import { useState } from 'react'
import { supabase } from './supabase'

type LoginProps = {
  onLogin: () => void
}

function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data, error: loginError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      })

    if (loginError || !data.user) {
      setError('Login Error: ' + loginError?.message)
      setLoading(false)
      return
    }

    const { data: profile, error: profileError } =
      await supabase
        .from('user_profiles')
        .select('role, is_active')
        .eq('id', data.user.id)
        .single()

   if (profileError) {
  await supabase.auth.signOut()
  setError('Profile Error: ' + profileError.message)
  setLoading(false)
  return
}

if (!profile) {
  await supabase.auth.signOut()
  setError('User Profile পাওয়া যায়নি।')
  setLoading(false)
  return
}

if (profile.role !== 'super_admin') {
  await supabase.auth.signOut()
  setError('Role পাওয়া গেছে: ' + profile.role)
  setLoading(false)
  return
}

if (!profile.is_active) {
  await supabase.auth.signOut()
  setError('এই অ্যাকাউন্ট Inactive।')
  setLoading(false)
  return
}

    setLoading(false)
    onLogin()
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'grid',
      placeItems: 'center',
      background: '#f1f5f9',
      padding: 20
    }}>
      <form
        onSubmit={handleLogin}
        style={{
          width: '100%',
          maxWidth: 400,
          padding: 32,
          background: '#ffffff',
          borderRadius: 16,
          boxShadow: '0 10px 35px #00000012'
        }}
      >
        <h1 style={{ color: '#123b78', textAlign: 'center' }}>
          OK NETWORK
        </h1>
        <p style={{ textAlign: 'center', color: '#64748b' }}>
          Super Admin Login
        </p>

        <label>Email Address</label>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
          style={{
            width: '100%',
            padding: 12,
            margin: '8px 0 18px',
            boxSizing: 'border-box'
          }}
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          style={{
            width: '100%',
            padding: 12,
            margin: '8px 0 18px',
            boxSizing: 'border-box'
          }}
        />

        {error && (
          <p style={{ color: 'red' }}>{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: 13,
            background: '#174b91',
            color: 'white',
            border: 0,
            borderRadius: 8,
            cursor: 'pointer'
          }}
        >
          {loading ? 'Checking...' : 'Login'}
        </button>
      </form>
    </div>
  )
}

export default Login
