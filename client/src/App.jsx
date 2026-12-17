
import { useEffect, useState } from 'react'

import Auth from './components/Auth.jsx'
import AddTransaction from './components/AddTransaction.jsx'
import TransactionList from './components/TransactionList.jsx'
import AIExpenseAssistant from './components/AIExpenseAssistant.jsx'
import BudgetManager from './components/BudgetManager.jsx'
import ExpenseCharts from './components/ExpenseCharts.jsx'
import AIInsights from './components/AIInsights.jsx'

import api from './api'

function Dashboard({ user, onLogout }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  async function loadDashboard() {
    try {
      setError('')
      const response = await api.get('/dashboard')
      setData(response.data)
    } catch (err) {
      console.error('Dashboard error:', err)
      setError(
        err.response?.data?.message ||
        'Could not load dashboard statistics.'
      )
    } finally {
      setLoading(false)
    }
  }

  async function refreshAll() {
    await loadDashboard()
    setRefreshKey((previous) => previous + 1)
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const money = (value) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(value || 0)

  return (
    <main className="min-h-screen bg-slate-50 p-5 md:p-10">

      {/* HEADER */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-indigo-600">
            ExpenseAI
          </h1>

          <p className="mt-2 text-slate-500">
            Welcome, {user?.name || user?.email}!
          </p>
        </div>

        <button
          onClick={onLogout}
          className="rounded-xl bg-rose-500 px-5 py-3 font-semibold text-white hover:bg-rose-600"
        >
          Logout
        </button>
      </header>

      {/* DASHBOARD TITLE */}
      <h2 className="mt-10 text-2xl font-bold text-slate-800">
        Your Financial Dashboard
      </h2>

      {/* FINANCIAL SUMMARY */}
      {loading ? (
        <p className="mt-6 text-slate-500">
          Loading financial statistics...
        </p>
      ) : error ? (
        <p className="mt-6 rounded-xl bg-rose-50 p-4 text-rose-600">
          {error}
        </p>
      ) : (
        <section className="mt-8 grid gap-5 md:grid-cols-3">

          <div className="rounded-2xl bg-white p-7 shadow-sm">
            <p className="text-slate-500">Total Balance</p>
            <h3 className="mt-4 text-3xl font-bold text-indigo-600">
              {money(data?.balance)}
            </h3>
          </div>

          <div className="rounded-2xl bg-white p-7 shadow-sm">
            <p className="text-slate-500">Total Income</p>
            <h3 className="mt-4 text-3xl font-bold text-emerald-600">
              {money(data?.totalIncome)}
            </h3>
          </div>

          <div className="rounded-2xl bg-white p-7 shadow-sm">
            <p className="text-slate-500">Total Expenses</p>
            <h3 className="mt-4 text-3xl font-bold text-rose-500">
              {money(data?.totalExpenses)}
            </h3>
          </div>

        </section>
      )}

      {/* ADD TRANSACTION */}
      <section className="mt-8">
        <AddTransaction onAdded={refreshAll} />
      </section>

      {/* AI EXPENSE ASSISTANT */}
      <section className="mt-8">
        <AIExpenseAssistant onAdded={refreshAll} />
      </section>

      {/* MONTHLY BUDGET */}
      <section className="mt-8">
        <BudgetManager />
      </section>

      {/* EXPENSE CHARTS */}
      <section className="mt-8">
        <ExpenseCharts />
      </section>

      {/* AI FINANCIAL INSIGHTS */}
      <section className="mt-8">
        <AIInsights />
      </section>

      {/* TRANSACTION HISTORY */}
      <section className="mt-8">
        <TransactionList refreshKey={refreshKey} />
      </section>

      <footer className="mt-12 border-t border-slate-200 py-6 text-center text-sm text-slate-500">
        ExpenseAI © 2026. Manage your money smarter.
      </footer>

    </main>
  )
}

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user')
      return savedUser ? JSON.parse(savedUser) : null
    } catch {
      localStorage.removeItem('user')
      return null
    }
  })

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  if (!user) {
    return <Auth onLogin={setUser} />
  }

  return (
    <Dashboard
      user={user}
      onLogout={handleLogout}
    />
  )
}
