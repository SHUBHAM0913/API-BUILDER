import { useState, useEffect } from 'react';
import { StatsGrid } from './components/StatsGrid';
import { UsageChart } from './components/UsageChart';
import { ApiKeyCard } from './components/ApiKeyCard';
import './App.css';

interface UserData {
  userId: number;
  apiKey: string;
}

interface Stats {
  total_requests: number;
  cost: number;
}

interface HistoryItem {
  day: string;
  count: number;
}

function App() {
  const [email, setEmail] = useState('');
  const [userData, setUserData] = useState<UserData | null>(null);
  const [stats, setStats] = useState<Stats>({ total_requests: 0, cost: 0 });
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [simulating, setSimulating] = useState(false);

  const setupUser = async () => {
    if (!email) return;
    setLoading(true);
    try {
      const res = await fetch('http://127.0.0.1:3001/admin/setup-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      setUserData(data);
      localStorage.setItem('api_billing_user', JSON.stringify(data));
    } finally {
      setLoading(false);
    }
  };

  const fetchDashboardData = async () => {
    if (!userData) return;
    const res = await fetch(`http://127.0.0.1:3001/dashboard/stats/${userData.userId}`);
    const data = await res.json();
    setStats({ total_requests: data.total_requests, cost: data.cost });
    setHistory(data.history || []);
  };

  const simulateCall = async () => {
    if (!userData) return;
    setSimulating(true);
    try {
      await fetch('http://127.0.0.1:3001/api/resource', {
        headers: { 'x-api-key': userData.apiKey }
      });
      await fetchDashboardData();
    } finally {
      setSimulating(false);
    }
  };

  useEffect(() => {
    const saved = localStorage.getItem('api_billing_user');
    if (saved) setUserData(JSON.parse(saved));
  }, []);

  useEffect(() => {
    if (userData) fetchDashboardData();
  }, [userData]);

  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="logo">BillWave<span>API</span></div>
        {userData && (
          <button className="logout-btn" onClick={() => {
            localStorage.removeItem('api_billing_user');
            setUserData(null);
          }}>Logout</button>
        )}
      </nav>

      <main className="content">
        {!userData ? (
          <div className="hero">
            <h1>Scalable API Billing <br/><span>Made Simple</span></h1>
            <p>Track every request, bill with precision. The modern standard for usage-based pricing.</p>
            <div className="setup-card card">
              <input 
                type="email" 
                placeholder="Enter your email to start" 
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
              <button onClick={setupUser} disabled={loading}>
                {loading ? 'Creating Account...' : 'Get My API Key'}
              </button>
            </div>
          </div>
        ) : (
          <div className="dashboard-layout">
            <header className="dashboard-header">
              <h2>Welcome back, <span>{email || 'Developer'}</span></h2>
              <button 
                className={`simulate-btn ${simulating ? 'pulse' : ''}`} 
                onClick={simulateCall}
                disabled={simulating}
              >
                {simulating ? 'Sending Request...' : 'Simulate Request ($0.01)'}
              </button>
            </header>

            <StatsGrid requests={stats.total_requests} cost={stats.cost} />
            
            <div className="dashboard-main">
              <UsageChart data={history.length > 0 ? history : [
                {day: new Date().toISOString(), count: stats.total_requests}
              ]} />
              <ApiKeyCard apiKey={userData.apiKey} />
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        <p>&copy; 2026 BillWave Systems Inc. Built with React & Node.js</p>
      </footer>
    </div>
  );
}

export default App;
