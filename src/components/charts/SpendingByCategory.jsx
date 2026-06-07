import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { useExpenseStore } from '../../store/expenseStore';
import { formatCurrency } from '../../utils/formatters';
import { getCategoryMeta } from '../../utils/categories';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    const d = payload[0];
    return (
      <div className="custom-tooltip">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: d.payload.color, fontWeight: 700 }}>{d.payload.icon}</span>
          <span style={{ fontWeight: 600 }}>{d.name}</span>
        </div>
        <div style={{ fontFamily: 'JetBrains Mono', fontWeight: 700, color: 'var(--text-primary)', marginTop: 4 }}>
          {formatCurrency(d.value)}
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {d.payload.pct}% of total
        </div>
      </div>
    );
  }
  return null;
};

export default function SpendingByCategory({ data }) {
  const categories = useExpenseStore(s => s.categories);

  if (!data || Object.keys(data).length === 0) {
    return (
      <div className="empty-state" style={{ padding: '40px 20px' }}>
        <div className="empty-state-icon">📊</div>
        <h3>No data yet</h3>
        <p>Add expenses to see category breakdown.</p>
      </div>
    );
  }

  const total = Object.values(data).reduce((s, v) => s + v, 0);
  const chartData = Object.entries(data)
    .sort(([, a], [, b]) => b - a)
    .map(([name, value]) => {
      const meta = getCategoryMeta(name, categories);
      return {
        name,
        value,
        icon: meta.icon,
        color: meta.color,
        pct: total > 0 ? Math.round((value / total) * 100) : 0,
      };
    });

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={chartData}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={80}
          paddingAngle={3}
          dataKey="value"
        >
          {chartData.map((entry, i) => (
            <Cell key={i} fill={entry.color} stroke="transparent" />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          formatter={(value) => (
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>{value}</span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
