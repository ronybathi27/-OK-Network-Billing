
import { useState } from 'react'
import { supabase } from './supabase'

function ResetPassword() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault()
    setMessage('')

    if (password.length < 8) {
      setMessage('Password কমপক্ষে ৮ অক্ষরের হতে হবে।')
      return
    }

    if (password !== confirmPassword) {
      setMessage('দুটি Password মিলছে না।')
      return
    }

    setLoading(true)

    const { error } = await supabase.auth.updateUser({
      password,
    })

    setLoading(false)

    if (error) {
      setMessage(error.message)
      return
    }

    setMessage('Password সফলভাবে পরিবর্তন হয়েছে। এখন Login করুন।')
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
        onSubmit={handleUpdate}
        style={{
          width: '100%',
          maxWidth: 400,
          padding: 32,
          background: 'white',
          borderRadius: 16
        }}
      >
        <h2 style={{ color: '#174b91' }}>
          Reset Password
        </h2>

        <label>New Password</label>
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          minLength={8}
          style={{ width: '100%', padding: 12, margin: '8px 0 18px', boxSizing: 'border-box' }}
        />

        <label>Confirm Password</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          required
          minLength={8}
          style={{ width: '100%', padding: 12, margin: '8px 0 18px', boxSizing: 'border-box' }}
        />

        {message && <p>{message}</p>}

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: 13,
            background: '#174b91',
            color: 'white',
            border: 0,
            borderRadius: 8
          }}
        >
          {loading ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  )
}

export default ResetPassword
