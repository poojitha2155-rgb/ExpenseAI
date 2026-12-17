
import { useState } from 'react'
import api from '../api'
import { Wallet, Mail, Lock, User, Sparkles } from 'lucide-react'

export default function Auth({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login'

      const response = await api.post(endpoint, {
        ...(isRegister && { name }),
        email,
        password,
      })

      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data.user))

      onLogin(response.data.user)
    } catch (error) {
      setMessage(error.response?.data?.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-5">
      <div className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-8 shadow-xl">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white">
            <Wallet size={28} />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">ExpenseAI</h1>
          <p className="mt-2 text-sm text-slate-500">
            {isRegister ? 'Create your account' : 'Welcome back! Sign in to continue'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="mb-2 block text-sm font-medium">Full name</label>
              <div className="flex items-center gap-3 rounded-xl border px-4">
                <User size={18} className="text-slate-400" />
                <input required value={name} onChange={e => setName(e.target.value)}
                  placeholder="Your name" className="w-full py-3 outline-none" />
              </div>
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm font-medium">Email address</label>
            <div className="flex items-center gap-3 rounded-xl border px-4">
              <Mail size={18} className="text-slate-400" />
              <input required type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com" className="w-full py-3 outline-none" />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Password</label>
            <div className="flex items-center gap-3 rounded-xl border px-4">
              <Lock size={18} className="text-slate-400" />
              <input required minLength={8} type="password" value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="At least 8 characters" className="w-full py-3 outline-none" />
            </div>
          </div>

          {message && (
            <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-600">{message}</p>
          )}

          <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
            <Sparkles size={18} />
            {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}
          <button onClick={() => { setIsRegister(!isRegister); setMessage('') }}
            className="ml-2 font-semibold text-indigo-600">
            {isRegister ? 'Sign in' : 'Register'}
          </button>
        </p>
      </div>
    </div>
  )
}
