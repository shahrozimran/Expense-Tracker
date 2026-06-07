import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell
} from 'recharts';
import { formatDateShort, formatCurrency } from '../../utils/formatters';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="custom-tooltip">
        <div style={{ fontWeight: 600, marginBottom: 4 }}>{label}</div>
        <div style={{ fontFamily: 'JetBrains Mono', fontWeight: 700, color: 'var(--accent-purple)' }}>
          {formatCurrency(payload[0].value)}
        </div>
      </div>
    );
  }
  return null;
};

export default function DailyBreakdown({ data }) {
  if (!data || Object.keys(data).length === 0) {
    return (
      <div className="empty-state" style={{ padding: '40px 20px' }}>
        <div className="empty-state-icon">📅</div>
        <h3>No data yet</h3>
        <p>Add expenses to see daily breakdown.</p>
      </div>
    );
  }

  const maxVal = Math.max(...Object.values(data));

  const chartData = Object.entries(data)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, amount]) => ({
      date: formatDateShort(date),
      amount,
      isMax: amount === maxVal,
    }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}
          width={40}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(124,92,252,0.08)' }} />
        <Bar dataKey="amount" radius={[6, 6, 0, 0]} maxBarSize={40}>
          {chartData.map((entry, i) => (
            <Cell
              key={i}
              fill={entry.isMax ? 'var(--accent-purple)' : 'var(--accent-purple-dim)'}
              stroke={entry.isMax ? 'var(--accent-purple)' : 'transparent'}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
