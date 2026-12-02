/**
 * ChartWrapper — Chart.js wrapper components for the SOC dashboard.
 *
 * Exports:
 *   LineChart     — Threat timeline / ingestion trend
 *   DoughnutChart — Severity distribution
 *   BarChart      — Top source IPs / rule hits
 *
 * All charts share the CyberCCTV chart theme (CHART_COLORS).
 * Chart.js defaults are overridden globally on import.
 */
import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  type ChartData,
  type ChartOptions,
} from 'chart.js';
import { Line, Doughnut, Bar } from 'react-chartjs-2';
import { CHART_COLORS } from '@/constants';

// ─── Register Chart.js ────────────────────────────────────────────────────────

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// ─── Global defaults ──────────────────────────────────────────────────────────

ChartJS.defaults.color = '#94A3B8';
ChartJS.defaults.font.family = 'Inter, sans-serif';
ChartJS.defaults.font.size = 12;
ChartJS.defaults.plugins.legend.labels.usePointStyle = true;
ChartJS.defaults.plugins.legend.labels.pointStyleWidth = 8;
ChartJS.defaults.plugins.tooltip.backgroundColor = CHART_COLORS.tooltip;
ChartJS.defaults.plugins.tooltip.borderColor = '#334155';
ChartJS.defaults.plugins.tooltip.borderWidth = 1;
ChartJS.defaults.plugins.tooltip.padding = 12;
ChartJS.defaults.plugins.tooltip.cornerRadius = 8;
ChartJS.defaults.plugins.tooltip.titleColor = '#FFFFFF';
ChartJS.defaults.plugins.tooltip.bodyColor = '#94A3B8';

// ─── Shared chart container ───────────────────────────────────────────────────

interface ChartWrapperProps {
  children: React.ReactNode;
  height?: number;
  className?: string;
}

export const ChartContainer: React.FC<ChartWrapperProps> = ({
  children,
  height = 280,
  className,
}) => (
  <div style={{ height }} className={className}>
    {children}
  </div>
);

// ─── Line Chart ───────────────────────────────────────────────────────────────

interface LineChartProps {
  labels: string[];
  datasets: ChartData<'line'>['datasets'];
  height?: number;
}

export const LineChart: React.FC<LineChartProps> = ({ labels, datasets, height = 280 }) => {
  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    scales: {
      x: {
        grid: { color: CHART_COLORS.grid, drawTicks: false },
        border: { display: false },
        ticks: { color: '#64748B', maxTicksLimit: 8 },
      },
      y: {
        grid: { color: CHART_COLORS.grid, drawTicks: false },
        border: { display: false },
        ticks: { color: '#64748B', padding: 8 },
        beginAtZero: true,
      },
    },
    plugins: {
      legend: { display: datasets.length > 1, position: 'top', align: 'end' },
    },
    elements: {
      line: { tension: 0.4 },
      point: { radius: 3, hoverRadius: 5 },
    },
  };

  return (
    <ChartContainer height={height}>
      <Line data={{ labels, datasets }} options={options} />
    </ChartContainer>
  );
};

// ─── Doughnut Chart ───────────────────────────────────────────────────────────

interface DoughnutChartProps {
  labels: string[];
  data: number[];
  colors?: string[];
  height?: number;
  cutout?: string;
}

export const DoughnutChart: React.FC<DoughnutChartProps> = ({
  labels,
  data,
  colors,
  height = 280,
  cutout = '68%',
}) => {
  const defaultColors = [
    CHART_COLORS.muted,
    CHART_COLORS.success,
    CHART_COLORS.warning,
    CHART_COLORS.orange,
    CHART_COLORS.danger,
  ];

  const options: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          padding: 16,
          color: '#94A3B8',
          boxWidth: 10,
          boxHeight: 10,
        },
      },
    },
  };

  return (
    <ChartContainer height={height}>
      <Doughnut
        data={{
          labels,
          datasets: [{
            data,
            backgroundColor: (colors ?? defaultColors).map((c) => `${c}CC`),
            borderColor: colors ?? defaultColors,
            borderWidth: 2,
            hoverOffset: 4,
          }],
        }}
        options={options}
      />
    </ChartContainer>
  );
};

// ─── Bar Chart ────────────────────────────────────────────────────────────────

interface BarChartProps {
  labels: string[];
  datasets: ChartData<'bar'>['datasets'];
  height?: number;
  horizontal?: boolean;
}

export const BarChart: React.FC<BarChartProps> = ({
  labels,
  datasets,
  height = 280,
  horizontal = false,
}) => {
  const options: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: horizontal ? 'y' : 'x',
    scales: {
      x: {
        grid: { color: horizontal ? CHART_COLORS.grid : 'transparent', drawTicks: false },
        border: { display: false },
        ticks: { color: '#64748B' },
      },
      y: {
        grid: { color: horizontal ? 'transparent' : CHART_COLORS.grid, drawTicks: false },
        border: { display: false },
        ticks: { color: '#64748B', padding: 8 },
        beginAtZero: true,
      },
    },
    plugins: {
      legend: { display: datasets.length > 1, position: 'top', align: 'end' },
    },
    borderRadius: 6,
    borderSkipped: false,
  } as ChartOptions<'bar'>;

  return (
    <ChartContainer height={height}>
      <Bar data={{ labels, datasets }} options={options} />
    </ChartContainer>
  );
};
