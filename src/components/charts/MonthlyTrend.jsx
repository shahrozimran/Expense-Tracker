import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Area, AreaChart
} from 'recharts';
import { formatMonth, formatCurrency } from '../../utils/formatters';

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div className="custom-tooltip">
        <div style={{ fontWeight: 600, marginBottom: 4 }}>
          {formatMonth(payload[0].payload.month)}
        </div>
        <div style={{ fontFamily: 'JetBrains Mono', fontWeight: 700, color: 'var(--accent-blue)' }}>
          {formatCurrency(payload[0].value)}
        </div>
      </div>
    );
  }
  return null;
};

export default function MonthlyTrend({ data }) {
  if (!data || Object.keys(data).length === 0) {
    return (
      <div className="empty-state" style={{ padding: '40px 20px' }}>
        <div className="empty-state-icon">📈</div>
        <h3>No trend data yet</h3>
        <p>Multiple months of data required.</p>
      </div>
    );
  }

  const chartData = Object.entries(data)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-12)
    .map(([month, amount]) => ({
      month,
      label: month.substring(5),
      amount,
    }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#4FC3F7" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#4FC3F7" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis
          dataKey="label"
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
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="amount"
          stroke="#4FC3F7"
          strokeWidth={2.5}
          fill="url(#blueGrad)"
          dot={{ fill: '#4FC3F7', strokeWidth: 2, r: 4 }}
          activeDot={{ r: 6, fill: '#fff', stroke: '#4FC3F7', strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
