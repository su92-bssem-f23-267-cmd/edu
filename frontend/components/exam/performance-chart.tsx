import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface ChartDataPoint {
  name: string;
  value?: number;
  obtained?: number;
  total?: number;
  percentage?: number;
  pass?: number;
  fail?: number;
}

interface PerformanceChartProps {
  type: 'subject-comparison' | 'performance-trend' | 'pass-fail-ratio' | 'class-ranking';
  data: ChartDataPoint[];
  height?: number;
}

export const PerformanceChart: React.FC<PerformanceChartProps> = ({
  type,
  data,
  height = 300,
}) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        style={{ height }}
        className="w-full flex items-center justify-center bg-slate-50/50 rounded-2xl animate-pulse dark:bg-slate-900/10 border border-slate-100 dark:border-slate-800"
      >
        <span className="text-2xs text-slate-400 font-semibold">Loading interactive analytics...</span>
      </div>
    );
  }

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  const renderChart = () => {
    switch (type) {
      case 'subject-comparison':
        // Bar Chart showing Obtained vs Total marks per subject
        return (
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-slate-800" />
            <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
            <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                fontSize: '11px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '10px' }} />
            <Bar dataKey="obtained" name="Obtained Marks" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            <Bar dataKey="total" name="Total Marks" fill="#E2E8F0" radius={[4, 4, 0, 0]} className="dark:fill-slate-800" />
          </BarChart>
        );

      case 'performance-trend':
        // Line Chart representing percentages over time / exams
        return (
          <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" className="dark:stroke-slate-800" />
            <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} />
            <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} domain={[0, 100]} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                fontSize: '11px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '10px' }} />
            <Line
              type="monotone"
              dataKey="percentage"
              name="Aggregate %"
              stroke="#3B82F6"
              strokeWidth={3}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        );

      case 'pass-fail-ratio':
        // Pie Chart representing Passed vs Failed student counts
        return (
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
              nameKey="name"
              label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={index === 0 ? '#10B981' : '#EF4444'} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                fontSize: '11px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '10px' }} />
          </PieChart>
        );

      case 'class-ranking':
        // Horizontal Bar Chart displaying average percentages of cohorts
        return (
          <BarChart layout="vertical" data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" className="dark:stroke-slate-800" />
            <XAxis type="number" stroke="#94A3B8" fontSize={10} tickLine={false} domain={[0, 100]} />
            <YAxis type="category" dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} width={80} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                fontSize: '11px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '10px' }} />
            <Bar dataKey="percentage" name="Class Average %" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
          </BarChart>
        );

      default:
        return null;
    }
  };

  return (
    <div className="w-full relative" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        {renderChart() as any}
      </ResponsiveContainer>
    </div>
  );
};

export default PerformanceChart;
