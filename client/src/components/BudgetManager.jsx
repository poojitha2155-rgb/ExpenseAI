
import { useEffect, useState } from 'react'
import { Plus, Trash2, Wallet } from 'lucide-react'
import api from '../api'

export default function BudgetManager() {
  const now = new Date()

  const [budgets, setBudgets] = useState([])
  const [category, setCategory] = useState('Food')
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const loadBudgets = async () => {
    try {
      const response = await api.get('/budgets')
      const result = response.data

      const list = Array.isArray(result)
        ? result
        : Array.isArray(result?.budgets)
          ? result.budgets
          : Array.isArray(result?.data)
            ? result.data
            : []

      setBudgets(list)
    } catch (error) {
      console.error('Budget loading error:', error)
      setMessage('Unable to load budgets.')
      setBudgets([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBudgets()
  }, [])

  const addBudget = async (e) => {
    e.preventDefault()
    setMessage('')

    try {
      await api.post('/budgets', {
        category,
        amount: Number(amount),
        month: now.getMonth() + 1,
        year: now.getFullYear(),
      })

      setAmount('')
      setMessage('Budget saved successfully!')
      await loadBudgets()
    } catch (error) {
      setMessage(
        error.response?.data?.message || 'Could not save budget.'
      )
    }
  }

  const deleteBudget = async (id) => {
    try {
      await api.delete(`/budgets/${id}`)
      setMessage('Budget deleted successfully!')
      await loadBudgets()
    } catch (error) {
      setMessage('Could not delete budget.')
    }
  }

  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm">

      <div className="mb-5 flex items-center gap-2">
        <Wallet className="text-indigo-600" />
        <h2 className="text-xl font-bold">Monthly Budgets</h2>
      </div>

      <form onSubmit={addBudget} className="mb-5 flex flex-wrap gap-3">

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border p-3"
        >
          {[
            'Food',
            'Transport',
            'Shopping',
            'Bills',
            'Health',
            'Education',
            'Entertainment',
            'Travel',
            'Other',
          ].map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <input
          type="number"
          min="1"
          step="0.01"
          required
          placeholder="Budget amount (₹)"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border p-3"
        />

        <button
          type="submit"
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-white"
        >
          <Plus size={18} />
          Add Budget
        </button>
      </form>

      {message && (
        <p className="mb-3 text-sm text-indigo-600">{message}</p>
      )}

      {loading ? (
        <p>Loading budgets...</p>
      ) : budgets.length === 0 ? (
        <p className="text-gray-500">
          No budgets added for this month yet.
        </p>
      ) : (
        <div className="space-y-4">

          {budgets.map((budget) => {
            const spent = Number(budget.spent || 0)
            const limit = Number(budget.amount || 0)

            const percent = limit > 0
              ? (spent / limit) * 100
              : 0

            return (
              <div
                key={budget._id}
                className="rounded-xl border p-4"
              >

                <div className="mb-2 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">
                      {budget.category}
                    </h3>

                    <p className="text-sm text-gray-500">
                      ₹{spent.toLocaleString('en-IN')} spent of ₹
                      {limit.toLocaleString('en-IN')}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteBudget(budget._id)}
                    className="text-red-500"
                    aria-label="Delete budget"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className={`h-full rounded-full ${
                      percent > 100 ? 'bg-red-500' : 'bg-indigo-500'
                    }`}
                    style={{
                      width: `${Math.min(percent, 100)}%`,
                    }}
                  />
                </div>

                <p className="mt-2 text-sm text-gray-500">
                  {Math.round(percent)}% used
                </p>

              </div>
            )
          })}

        </div>
      )}

    </section>
  )
}
