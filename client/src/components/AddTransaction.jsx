
import { useState } from 'react'
import api from '../api'

export default function AddTransaction({ onAdded }) {
  const [form, setForm] = useState({
    title: '',
    amount: '',
    type: 'expense',
    category: 'Food',
    date: new Date().toISOString().split('T')[0],
    notes: '',
  })

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      await api.post('/transactions', {
        ...form,
        amount: Number(form.amount),
      })

      setMessage('Transaction added successfully!')
      setForm({
        title: '',
        amount: '',
        type: 'expense',
        category: 'Food',
        date: new Date().toISOString().split('T')[0],
        notes: '',
      })

      if (onAdded) onAdded()
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not add transaction.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="mt-8 rounded-2xl bg-white p-7 shadow-sm">
      <h2 className="text-xl font-bold text-slate-800">Add Transaction</h2>
      <p className="mt-2 text-sm text-slate-500">
        Record your income or expenses.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Transaction title"
          required
          className="rounded-xl border p-3 outline-none focus:border-indigo-500"
        />

        <input
          name="amount"
          type="number"
          min="0.01"
          step="0.01"
          value={form.amount}
          onChange={handleChange}
          placeholder="Amount (₹)"
          required
          className="rounded-xl border p-3 outline-none focus:border-indigo-500"
        />

        <select
          name="type"
          value={form.type}
          onChange={handleChange}
          className="rounded-xl border p-3"
        >
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>

        <select
          name="category"
          value={form.category}
          onChange={handleChange}
          className="rounded-xl border p-3"
        >
          <option>Food</option>
          <option>Transport</option>
          <option>Shopping</option>
          <option>Bills</option>
          <option>Entertainment</option>
          <option>Health</option>
          <option>Education</option>
          <option>Salary</option>
          <option>Business</option>
          <option>Other</option>
        </select>

        <input
          name="date"
          type="date"
          value={form.date}
          onChange={handleChange}
          required
          className="rounded-xl border p-3"
        />

        <input
          name="notes"
          value={form.notes}
          onChange={handleChange}
          placeholder="Notes (optional)"
          className="rounded-xl border p-3"
        />

        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-indigo-600 p-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 md:col-span-2"
        >
          {loading ? 'Adding...' : 'Add Transaction'}
        </button>
      </form>

      {message && (
        <p className="mt-4 text-sm font-medium text-indigo-600">{message}</p>
      )}
    </section>
  )
}
