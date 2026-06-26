import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const CategoryChart = ({ data, currency = 'INR' }) => {
  // If data is empty
  const categories = Object.keys(data || {});
  const values = Object.values(data || {});

  const chartData = {
    labels: categories.length > 0 ? categories : ['No Data'],
    datasets: [
      {
        label: 'Category Spending',
        data: values.length > 0 ? values : [1],
        backgroundColor: [
          'rgba(99, 102, 241, 0.65)',  // Indigo
          'rgba(16, 185, 129, 0.65)',  // Emerald
          'rgba(245, 158, 11, 0.65)',  // Amber
          'rgba(239, 68, 68, 0.65)',    // Rose
          'rgba(14, 165, 233, 0.65)',  // Sky
          'rgba(168, 85, 247, 0.65)',  // Purple
          'rgba(236, 72, 153, 0.65)',  // Pink
          'rgba(107, 114, 128, 0.65)', // Gray
        ],
        borderColor: [
          'rgba(99, 102, 241, 1)',
          'rgba(16, 185, 129, 1)',
          'rgba(245, 158, 11, 1)',
          'rgba(239, 68, 68, 1)',
          'rgba(14, 165, 233, 1)',
          'rgba(168, 85, 247, 1)',
          'rgba(236, 72, 153, 1)',
          'rgba(107, 114, 128, 1)',
        ],
        borderWidth: 1.5,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          color: document.documentElement.classList.contains('dark') ? '#e2e8f0' : '#334155',
          font: {
            family: 'Inter',
            size: 11,
            weight: '500',
          },
          padding: 15,
        },
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            if (categories.length === 0) return 'No expenses logged';
            const value = context.raw;
            return ` ${context.label}: ${currency} ${value.toFixed(2)}`;
          },
        },
      },
    },
    cutout: '65%',
  };

  return (
    <div className="glass-card border rounded-3xl p-6 h-[320px] flex flex-col justify-between">
      <h4 className="text-base font-bold text-slate-800 dark:text-slate-100">
        Spending by Category
      </h4>
      <div className="relative flex-1 min-h-[220px] max-h-[230px] mt-2">
        <Doughnut data={chartData} options={options} />
      </div>
    </div>
  );
};

export default CategoryChart;
