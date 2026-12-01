import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { formatCurrencyBRL } from '../utils/format'
import './BudgetPieChart.css'

function BudgetPieChart({ categories }) {
  const total = categories.reduce((sum, category) => sum + category.amount, 0)

  const chartData = categories.map((category) => ({
    name: category.label,
    value: category.amount,
    color: category.color,
  }))

  return (
    <div className="pie-card">
      <h2 className="pie-card__title">Distribuição do salário</h2>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={100}
            label={({ value }) =>
              total > 0 ? `${((value / total) * 100).toFixed(1)}%` : '0%'
            }
          >
            {chartData.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => formatCurrencyBRL(value)} />
          <Legend
            layout="vertical"
            verticalAlign="middle"
            align="right"
            wrapperStyle={{ fontSize: 13 }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

export default BudgetPieChart
