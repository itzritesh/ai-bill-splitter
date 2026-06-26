import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const MonthlyChart = ({ data, currency = 'INR' }) => {
  const months = Object.keys(data || {});
  const values = Object.values(data || {});

  const chartData = {
    labels: months.length > 0 ? months : ['No Data'],
    datasets: [
      {
        label: 'Monthly Spending',
        data: values.length > 0 ? values : [0],
        backgroundColor: 'rgba(99, 102, 241, 0.4)', // Indigo
        borderColor: 'rgba(99, 102, 241, 1)',
        borderWidth: 1.5,
        borderRadius: 10,
        borderSkipped: false,
        hoverBackgroundColor: 'rgba(99, 102, 241, 0.75)',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context) => ` Total: ${currency} ${context.raw.toFixed(2)}`,
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: document.documentElement.classList.contains('dark') ? '#94a3b8' : '#64748b',
          font: {
            family: 'Inter',
            size: 10,
            weight: '600',
          },
        },
      },
      y: {
        grid: {
          color: document.documentElement.classList.contains('dark') ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
        },
        ticks: {
          color: document.documentElement.classList.contains('dark') ? '#94a3b8' : '#64748b',
          font: {
            family: 'Inter',
            size: 10,
          },
        },
      },
    },
  };

  return (
    <div className="glass-card border rounded-3xl p-6 h-[320px] flex flex-col justify-between">
      <h4 className="text-base font-bold text-slate-800 dark:text-slate-100">
        Monthly Spending Trend
      </h4>
      <div className="relative flex-1 min-h-[220px] max-h-[230px] mt-2">
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
};

export default MonthlyChart;
