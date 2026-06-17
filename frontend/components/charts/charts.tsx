'use client';

import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart as RechartsLineChart,
  Line,
  AreaChart as RechartsAreaChart,
  Area,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
} from 'recharts';
import { ChartDataPoint, PieDataPoint } from '../../types/dashboard';

interface CustomChartProps {
  data: ChartDataPoint[];
  xKey: string;
  dataKeys: string[];
  colors?: string[];
  height?: number;
}

const ChartContainer: React.FC<{ children: React.ReactNode; height: number }> = ({ children, height }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const handle = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(handle);
  }, []);

  if (!mounted) {
    return (
      <div
        className="w-full flex items-center justify-center bg-slate-50/50 rounded-2xl animate-pulse"
        style={{ height }}
      >
        <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        {children as React.ReactElement}
      </ResponsiveContainer>
    </div>
  );
};

export const BarChart: React.FC<CustomChartProps> = ({
  data,
  xKey,
  dataKeys,
  colors = ['#2563EB', '#38BDF8'],
  height = 300,
}) => {
  return (
    <ChartContainer height={height}>
      <RechartsBarChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
        <XAxis dataKey={xKey} stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
        <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{
            background: 'rgba(255, 255, 255, 0.95)',
            border: 'none',
            borderRadius: '12px',
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
          }}
          labelStyle={{ fontWeight: 'bold', color: '#0F172A', fontSize: 11 }}
          itemStyle={{ fontSize: 11 }}
        />
        <Legend verticalAlign="top" height={36} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
        {dataKeys.map((key, index) => (
          <Bar
            key={key}
            dataKey={key}
            fill={colors[index % colors.length]}
            radius={[4, 4, 0, 0]}
            maxBarSize={45}
          />
        ))}
      </RechartsBarChart>
    </ChartContainer>
  );
};

export const LineChart: React.FC<CustomChartProps> = ({
  data,
  xKey,
  dataKeys,
  colors = ['#2563EB', '#38BDF8'],
  height = 300,
}) => {
  return (
    <ChartContainer height={height}>
      <RechartsLineChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
        <XAxis dataKey={xKey} stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
        <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{
            background: 'rgba(255, 255, 255, 0.95)',
            border: 'none',
            borderRadius: '12px',
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
          }}
          labelStyle={{ fontWeight: 'bold', color: '#0F172A', fontSize: 11 }}
          itemStyle={{ fontSize: 11 }}
        />
        <Legend verticalAlign="top" height={36} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
        {dataKeys.map((key, index) => (
          <Line
            key={key}
            type="monotone"
            dataKey={key}
            stroke={colors[index % colors.length]}
            strokeWidth={3}
            dot={{ r: 4, strokeWidth: 2 }}
            activeDot={{ r: 6 }}
          />
        ))}
      </RechartsLineChart>
    </ChartContainer>
  );
};

export const AreaChart: React.FC<CustomChartProps> = ({
  data,
  xKey,
  dataKeys,
  colors = ['#2563EB'],
  height = 300,
}) => {
  return (
    <ChartContainer height={height}>
      <RechartsAreaChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
        <defs>
          {dataKeys.map((key, index) => (
            <linearGradient key={key} id={`grad_${key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={colors[index % colors.length]} stopOpacity={0.4} />
              <stop offset="95%" stopColor={colors[index % colors.length]} stopOpacity={0.0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
        <XAxis dataKey={xKey} stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
        <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
        <Tooltip
          contentStyle={{
            background: 'rgba(255, 255, 255, 0.95)',
            border: 'none',
            borderRadius: '12px',
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
          }}
          labelStyle={{ fontWeight: 'bold', color: '#0F172A', fontSize: 11 }}
          itemStyle={{ fontSize: 11 }}
        />
        {dataKeys.map((key, index) => (
          <Area
            key={key}
            type="monotone"
            dataKey={key}
            stroke={colors[index % colors.length]}
            strokeWidth={3}
            fillOpacity={1}
            fill={`url(#grad_${key})`}
          />
        ))}
      </RechartsAreaChart>
    </ChartContainer>
  );
};

interface CustomPieProps {
  data: PieDataPoint[];
  colors?: string[];
  height?: number;
}

export const PieChart: React.FC<CustomPieProps> = ({
  data,
  colors = ['#2563EB', '#38BDF8', '#10B981', '#F59E0B', '#EF4444'],
  height = 280,
}) => {
  return (
    <ChartContainer height={height}>
      <RechartsPieChart margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={80}
          paddingAngle={3}
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} stroke="transparent" />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{
            background: 'rgba(255, 255, 255, 0.95)',
            border: 'none',
            borderRadius: '12px',
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
          }}
        />
        <Legend verticalAlign="bottom" height={36} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
      </RechartsPieChart>
    </ChartContainer>
  );
};
