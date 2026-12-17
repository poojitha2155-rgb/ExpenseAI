
import { useEffect, useState } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import api from '../api'

const COLORS = [
  '#6366f1',
  '#06b6d4',
  '#f59e0b',
  '#10b981',
  '#ef4444',
  '#8b5cf6',
  '#ec4899',
]

export default function ExpenseCharts() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadTransactions = async () => {
      try {
        const response = await api.get('/transactions')
        const result = response.data

        // Support different backend response formats
        const list = Array.isArray(result)
          ? result
          : Array.isArray(result?.transactions)
            ? result.transactions
            : Array.isArray(result?.data)
              ? result.data
              : []

        setTransactions(list)
      } catch (err) {
        console.error('Chart loading error:', err)
        setError('Unable to load transaction analytics.')
      } finally {
        setLoading(false)
      }
    }

    loadTransactions()
  }, [])

  if (loading) {
    return <p className="p-5">Loading analytics...</p>
  }

  if (error) {
    return (
      <div className="rounded-xl bg-red-50 p-5 text-red-600">
        {error}
      </div>
    )
  }

  // Monthly income and expenses
  const monthlyMap = {}

  transactions.forEach((item) => {
    const date = new Date(item.date)

    if (Number.isNaN(date.getTime())) return

    const key = `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, '0')}`

    const month = date.toLocaleString('en-IN', {
      month: 'short',
      year: '2-digit',
    })

    if (!monthlyMap[key]) {
      monthlyMap[key] = {
        month,
        income: 0,
        expenses: 0,
      }
    }

    if (item.type === 'income') {
      monthlyMap[key].income += Number(item.amount) || 0
    } else if (item.type === 'expense') {
      monthlyMap[key].expenses += Number(item.amount) || 0
    }
  })

  const monthlyData = Object.keys(monthlyMap)
    .sort()
    .map((key) => monthlyMap[key])

  // Category-wise expenses
  const categoryMap = {}

  transactions
    .filter((item) => item.type === 'expense')
    .forEach((item) => {
      const category = item.category || 'Other'

      categoryMap[category] =
        (categoryMap[category] || 0) + (Number(item.amount) || 0)
    })

  const categoryData = Object.entries(categoryMap).map(
    ([name, value]) => ({
      name,
      value,
    })
  )

  return (
    <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">

      {/* MONTHLY CHART */}
      <div className="rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="mb-5 text-lg font-bold">
          Income vs Expenses
        </h2>

        {monthlyData.length === 0 ? (
          <p className="text-gray-500">
            Add transactions to see your monthly chart.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />

              <Tooltip
                formatter={(value) =>
                  `₹${Number(value).toLocaleString('en-IN')}`
                }
              />

              <Legend />

              <Bar
                dataKey="income"
                name="Income"
                fill="#10b981"
                radius={[5, 5, 0, 0]}
              />

              <Bar
                dataKey="expenses"
                name="Expenses"
                fill="#6366f1"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* CATEGORY CHART */}
      <div className="rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="mb-5 text-lg font-bold">
          Expenses by Category
        </h2>

        {categoryData.length === 0 ? (
          <p className="text-gray-500">
            Add expense transactions to see category breakdown.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {categoryData.map((item, index) => (
                  <Cell
                    key={item.name}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>

              <Tooltip
                formatter={(value) =>
                  `₹${Number(value).toLocaleString('en-IN')}`
                }
              />

              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  )
}
