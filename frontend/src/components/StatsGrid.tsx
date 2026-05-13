import React from 'react';

interface StatsGridProps {
  requests: number;
  cost: number;
}

export const StatsGrid: React.FC<StatsGridProps> = ({ requests, cost }) => {
  return (
    <div className="grid">
      <div className="card stats-card">
        <div className="card-icon">📊</div>
        <div>
          <h3>Total Requests</h3>
          <div className="value">{requests.toLocaleString()}</div>
        </div>
      </div>
      <div className="card stats-card">
        <div className="card-icon">💰</div>
        <div>
          <h3>Estimated Cost</h3>
          <div className="value">${cost.toFixed(2)}</div>
        </div>
      </div>
    </div>
  );
};
