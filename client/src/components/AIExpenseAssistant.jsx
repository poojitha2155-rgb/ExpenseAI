
import { useState } from 'react'
import api from '../api'

export default function AIExpenseAssistant({ onAdded }) {
  const [text, setText] = useState('')
  const [transaction, setTransaction] = useState(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  async function analyzeExpense(e) {
    e.preventDefault()
    if (!text.trim()) return

    setLoading(true)
    setMessage('')
    setTransaction(null)

    try {
      const response = await api.post('/ai/parse-expense', { text })
      const parsed = response.data.transaction || response.data

      setTransaction({
        title: parsed.title || '',
        amount: parsed.amount || '',
        type: parsed.type || 'expense',
        category: parsed.category || 'Other',
        notes: parsed.notes || text,
        date: new Date().toISOString().slice(0, 10),
      })
    } catch (error) {
      setMessage(error.response?.data?.message || 'AI could not understand this entry.')
    } finally {
      setLoading(false)
    }
  }

  function updateField(field, value) {
    setTransaction((previous) => ({ ...previous, [field]: value }))
  }

  async function saveTransaction() {
    if (!transaction.title || !transaction.amount || Number(transaction.amount) <= 0) {
      setMessage('Please check the title and amount.')
      return
    }

    setSaving(true)
    setMessage('')

    try {
      await api.post('/transactions', {
        ...transaction,
        amount: Number(transaction.amount),
      })

      setMessage('Transaction saved successfully!')
      setTransaction(null)
      setText('')
      if (onAdded) onAdded()
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not save transaction.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="mt-8 rounded-2xl border border-indigo-100 bg-white p-7 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-indigo-100 p-3 text-xl">✨</div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">AI Expense Assistant</h2>
          <p className="text-sm text-slate-500">
            Describe your income or expense in simple language.
          </p>
        </div>
      </div>

      <form onSubmit={analyzeExpense} className="mt-6">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Example: I spent ₹250 on lunch today..."
          rows={3}
          required
          className="w-full rounded-xl border p-4 outline-none focus:border-indigo-500"
        />

        <button
          type="submit"
          disabled={loading}
          className="mt-3 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {loading ? 'AI is analyzing...' : '✨ Analyze with AI'}
        </button>
      </form>

      {message && (
        <p className="mt-4 rounded-lg bg-indigo-50 p-3 text-sm text-indigo-700">
          {message}
        </p>
      )}

      {transaction && (
        <div className="mt-6 rounded-xl border bg-slate-50 p-5">
          <h3 className="mb-4 font-bold text-slate-800">
            Review AI Result Before Saving
          </h3>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm font-medium">
              Title
              <input
                value={transaction.title}
                onChange={(e) => updateField('title', e.target.value)}
                className="mt-1 w-full rounded-lg border bg-white p-3"
              />
            </label>

            <label className="text-sm font-medium">
              Amount (₹)
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={transaction.amount}
                onChange={(e) => updateField('amount', e.target.value)}
                className="mt-1 w-full rounded-lg border bg-white p-3"
              />
            </label>

            <label className="text-sm font-medium">
              Type
              <select
                value={transaction.type}
                onChange={(e) => updateField('type', e.target.value)}
                className="mt-1 w-full rounded-lg border bg-white p-3"
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </label>

            <label className="text-sm font-medium">
              Category
              <input
                value={transaction.category}
                onChange={(e) => updateField('category', e.target.value)}
                className="mt-1 w-full rounded-lg border bg-white p-3"
              />
            </label>

            <label className="text-sm font-medium md:col-span-2">
              Date
              <input
                type="date"
                value={transaction.date}
                onChange={(e) => updateField('date', e.target.value)}
                className="mt-1 w-full rounded-lg border bg-white p-3"
              />
            </label>
          </div>

          <button
            onClick={saveTransaction}
            disabled={saving}
            className="mt-5 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Confirm & Save Transaction'}
          </button>
        </div>
      )}
    </section>
  )
}
