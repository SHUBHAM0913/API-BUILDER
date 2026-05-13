import React from 'react';

interface UsageChartProps {
  data: { day: string; count: number }[];
}

export const UsageChart: React.FC<UsageChartProps> = ({ data }) => {
  const maxCount = Math.max(...data.map(d => d.count), 1);

  return (
    <div className="card chart-card">
      <h3>Usage Last 7 Days</h3>
      <div className="chart-container">
        {data.length === 0 ? (
          <p className="empty-state">No activity yet</p>
        ) : (
          data.map((d, i) => (
            <div key={i} className="chart-bar-wrapper">
              <div 
                className="chart-bar" 
                style={{ height: `${(d.count / maxCount) * 100}%` }}
                title={`${d.count} requests`}
              >
                <span className="bar-tooltip">{d.count}</span>
              </div>
              <span className="bar-label">{new Date(d.day).toLocaleDateString(undefined, { weekday: 'short' })}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
