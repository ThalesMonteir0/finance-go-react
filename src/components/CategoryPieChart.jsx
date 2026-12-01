import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import './CategoryPieChart.css'

// data: [{ categoria, porcentagem }]; colors: { [categoria]: cor }
function CategoryPieChart({ data, colors }) {
  const chartData = data.map((item) => ({
    name: item.categoria,
    value: item.porcentagem,
  }))

  return (
    <div className="pie-card">
      <h2 className="pie-card__title">Gasto por categoria</h2>
      <ResponsiveContainer width="100%" height={320}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={110}
            // Sem animação o gráfico aparece na hora; as porcentagens ficam
            // na legenda (o recharts só desenha rótulos após a animação).
            isAnimationActive={false}
          >
            {chartData.map((entry) => (
              <Cell key={entry.name} fill={colors[entry.name]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value) => [`${value.toFixed(2)}%`, 'Percentual']}
          />
          <Legend
            layout="vertical"
            verticalAlign="middle"
            align="right"
            wrapperStyle={{ fontSize: 13 }}
            formatter={(name, entry) =>
              `${name} · ${entry.payload.value.toFixed(1).replace('.', ',')}%`
            }
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

export default CategoryPieChart
