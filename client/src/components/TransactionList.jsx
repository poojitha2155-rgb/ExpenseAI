
import { useEffect, useState } from 'react'
import api from '../api'

export default function TransactionList({ refreshKey = 0 }) {
  const [transactions, setTransactions] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState({})

  async function loadTransactions() {
    try {
      setLoading(true)
      const response = await api.get('/transactions')
      setTransactions(Array.isArray(response.data) ? response.data : response.data.transactions || [])
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not load transactions.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTransactions()
  }, [refreshKey])

  async function deleteTransaction(id) {
    if (!window.confirm('Are you sure you want to delete this transaction?')) return

    try {
      await api.delete(`/transactions/${id}`)
      setMessage('Transaction deleted successfully.')
      await loadTransactions()
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not delete transaction.')
    }
  }

  function startEdit(item) {
    setEditingId(item._id)
    setEditForm({
      title: item.title,
      amount: item.amount,
      type: item.type,
      category: item.category,
      date: item.date ? new Date(item.date).toISOString().slice(0, 10) : '',
      notes: item.notes || '',
    })
    setMessage('')
  }

  async function saveEdit(id) {
    try {
      await api.put(`/transactions/${id}`, {
        ...editForm,
        amount: Number(editForm.amount),
      })
      setEditingId(null)
      setMessage('Transaction updated successfully.')
      await loadTransactions()
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not update transaction.')
    }
  }

  const filteredTransactions = transactions.filter((item) => {
    const matchesSearch = `${item.title} ${item.category}`.toLowerCase().includes(search.toLowerCase())
    const matchesFilter = filter === 'all' || item.type === filter
    return matchesSearch && matchesFilter
  })

  const money = (value) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(value || 0)

  return (
    <section className="mt-8 rounded-2xl bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Transaction History</h2>
          <p className="mt-1 text-sm text-slate-500">Manage all your transactions.</p>
        </div>
        <button
          onClick={loadTransactions}
          className="rounded-lg border px-4 py-2 text-sm hover:bg-slate-50"
        >
          Refresh
        </button>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title or category..."
          className="rounded-xl border p-3 outline-none focus:border-indigo-500"
        />
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-xl border p-3"
        >
          <option value="all">All Transactions</option>
          <option value="income">Income Only</option>
          <option value="expense">Expenses Only</option>
        </select>
      </div>

      {message && <p className="mt-4 text-sm text-indigo-600">{message}</p>}

      {loading ? (
        <p className="mt-6 text-slate-500">Loading transactions...</p>
      ) : filteredTransactions.length === 0 ? (
        <p className="mt-6 text-slate-500">No matching transactions found.</p>
      ) : (
        <div className="mt-5 space-y-3">
          {filteredTransactions.map((item) => (
            <div key={item._id} className="rounded-xl border p-4">
              {editingId === item._id ? (
                <div className="grid gap-3 md:grid-cols-2">
                  <input
                    value={editForm.title}
                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                    placeholder="Title"
                    className="rounded-lg border p-2"
                  />
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={editForm.amount}
                    onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })}
                    className="rounded-lg border p-2"
                  />
                  <select
                    value={editForm.type}
                    onChange={(e) => setEditForm({ ...editForm, type: e.target.value })}
                    className="rounded-lg border p-2"
                  >
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                  </select>
                  <input
                    value={editForm.category}
                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                    placeholder="Category"
                    className="rounded-lg border p-2"
                  />
                  <input
                    type="date"
                    value={editForm.date}
                    onChange={(e) => setEditForm({ ...editForm, date: e.target.value })}
                    className="rounded-lg border p-2"
                  />
                  <input
                    value={editForm.notes}
                    onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                    placeholder="Notes"
                    className="rounded-lg border p-2"
                  />
                  <div className="flex gap-2 md:col-span-2">
                    <button
                      onClick={() => saveEdit(item._id)}
                      className="rounded-lg bg-indigo-600 px-4 py-2 text-white"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="rounded-lg border px-4 py-2"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-slate-800">{item.title}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {item.category} · {new Date(item.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <p className={`font-bold ${item.type === 'income' ? 'text-emerald-600' : 'text-rose-500'}`}>
                      {item.type === 'income' ? '+' : '-'}{money(item.amount)}
                    </p>
                    <button
                      onClick={() => startEdit(item)}
                      className="rounded-lg border px-3 py-2 text-sm hover:bg-slate-50"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteTransaction(item._id)}
                      className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600 hover:bg-rose-100"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
