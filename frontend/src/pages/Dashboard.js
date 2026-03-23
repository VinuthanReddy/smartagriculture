import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { diseaseAPI, weatherAPI, marketAPI, soilAPI, irrigationAPI, consultationAPI, cropAPI, inventoryAPI } from '../services/api';
import { useAuth } from '../services/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#2e7d32', '#f57f17', '#c62828', '#1565c0', '#6a1b9a', '#00838f', '#558b2f'];

const Dashboard = () => {
  const { farmer } = useAuth();
  const [stats, setStats] = useState({ diseases: 0, weather: 0, market: 0, soil: 0, irrigation: 0, consultations: 0, crops: 0, inventory: 0 });
  const [diseases, setDiseases] = useState([]);
  const [marketPrices, setMarketPrices] = useState([]);
  const [crops, setCrops] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [d, w, m, s, i, c, cr, inv] = await Promise.all([
          diseaseAPI.getAll(), weatherAPI.getAll(), marketAPI.getAll(),
          soilAPI.getAll(), irrigationAPI.getAll(), consultationAPI.getAll(),
          cropAPI.getAll(), inventoryAPI.getAll()
        ]);
        setStats({ diseases: d.data.length, weather: w.data.length, market: m.data.length, soil: s.data.length, irrigation: i.data.length, consultations: c.data.length, crops: cr.data.length, inventory: inv.data.length });
        setDiseases(d.data.slice(0, 5));
        setMarketPrices(m.data.slice(0, 6));
        setCrops(cr.data.slice(0, 5));
        setInventory(inv.data.filter(item => item.status === 'LOW_STOCK' || item.status === 'OUT_OF_STOCK').slice(0, 5));
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const statsCards = [
    { label: 'Crops Tracked', value: stats.crops, icon: '🌱', color: '#e8f5e9', link: '/crops' },
    { label: 'Inventory Items', value: stats.inventory, icon: '📦', color: '#e3f2fd', link: '/inventory' },
    { label: 'Disease Reports', value: stats.diseases, icon: '🦠', color: '#ffebee', link: '/diseases' },
    { label: 'Weather Records', value: stats.weather, icon: '🌤️', color: '#f3e5f5', link: '/weather' },
    { label: 'Market Listings', value: stats.market, icon: '💹', color: '#fff8e1', link: '/market' },
    { label: 'Soil Reports', value: stats.soil, icon: '🧪', color: '#e0f7fa', link: '/soil' },
    { label: 'Irrigation Schedules', value: stats.irrigation, icon: '💧', color: '#fce4ec', link: '/irrigation' },
    { label: 'Consultations', value: stats.consultations, icon: '👨‍💼', color: '#f1f8e9', link: '/consultations' },
  ];

  const cropStatusData = [
    { name: 'Growing', value: crops.filter(c => c.status === 'GROWING').length },
    { name: 'Harvested', value: crops.filter(c => c.status === 'HARVESTED').length },
    { name: 'Failed', value: crops.filter(c => c.status === 'FAILED').length },
  ].filter(d => d.value > 0);

  const priceChartData = marketPrices.map(p => ({ name: p.cropName, Modal: p.modalPrice, Min: p.minPrice, Max: p.maxPrice }));

  if (loading) return <div className="loading">Loading dashboard...</div>;

  return (
    <div>
      <div className="page-header">
        <h1>Welcome, {farmer?.name}! 👋</h1>
        <p>Smart Agriculture Management Dashboard</p>
      </div>

      <div className="stats-grid">
        {statsCards.map((s) => (
          <Link to={s.link} key={s.label} style={{ textDecoration: 'none' }}>
            <div className="stat-card" style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
              <div className="stat-icon" style={{ background: s.color }}>{s.icon}</div>
              <div className="stat-info"><h3>{s.value}</h3><p>{s.label}</p></div>
            </div>
          </Link>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
        {priceChartData.length > 0 && (
          <div className="card">
            <div className="card-header"><span className="card-title">💹 Market Price Overview</span></div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={priceChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="Min" fill="#a5d6a7" />
                <Bar dataKey="Modal" fill="#2e7d32" />
                <Bar dataKey="Max" fill="#1b5e20" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
        {cropStatusData.length > 0 && (
          <div className="card">
            <div className="card-header"><span className="card-title">🌱 Crop Status Overview</span></div>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={cropStatusData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {cropStatusData.map((entry, idx) => <Cell key={idx} fill={COLORS[idx]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
        {crops.length > 0 && (
          <div className="card">
            <div className="card-header">
              <span className="card-title">🌱 Recent Crops</span>
              <Link to="/crops" className="btn btn-secondary btn-sm">View All</Link>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
              <thead><tr><th style={{ textAlign: 'left', padding: '8px', background: '#e8f5e9', color: '#1b5e20' }}>Crop</th><th style={{ textAlign: 'left', padding: '8px', background: '#e8f5e9', color: '#1b5e20' }}>Season</th><th style={{ textAlign: 'left', padding: '8px', background: '#e8f5e9', color: '#1b5e20' }}>Stage</th><th style={{ textAlign: 'left', padding: '8px', background: '#e8f5e9', color: '#1b5e20' }}>Status</th></tr></thead>
              <tbody>
                {crops.map(c => (
                  <tr key={c.id}>
                    <td style={{ padding: '8px', borderBottom: '1px solid #f0f0f0' }}><strong>{c.cropName}</strong> {c.variety && <span style={{ color: '#888', fontSize: '0.8rem' }}>({c.variety})</span>}</td>
                    <td style={{ padding: '8px', borderBottom: '1px solid #f0f0f0' }}>{c.season}</td>
                    <td style={{ padding: '8px', borderBottom: '1px solid #f0f0f0', fontSize: '0.8rem' }}>{c.growthStage}</td>
                    <td style={{ padding: '8px', borderBottom: '1px solid #f0f0f0' }}><span className={`badge ${c.status === 'GROWING' ? 'badge-success' : c.status === 'HARVESTED' ? 'badge-info' : 'badge-danger'}`}>{c.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {inventory.length > 0 && (
          <div className="card">
            <div className="card-header">
              <span className="card-title">⚠️ Stock Alerts</span>
              <Link to="/inventory" className="btn btn-secondary btn-sm">View All</Link>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
              <thead><tr><th style={{ textAlign: 'left', padding: '8px', background: '#fff3e0', color: '#e65100' }}>Item</th><th style={{ textAlign: 'left', padding: '8px', background: '#fff3e0', color: '#e65100' }}>Qty</th><th style={{ textAlign: 'left', padding: '8px', background: '#fff3e0', color: '#e65100' }}>Status</th></tr></thead>
              <tbody>
                {inventory.map(i => (
                  <tr key={i.id}>
                    <td style={{ padding: '8px', borderBottom: '1px solid #f0f0f0' }}><strong>{i.itemName}</strong></td>
                    <td style={{ padding: '8px', borderBottom: '1px solid #f0f0f0' }}>{i.quantity} {i.unit}</td>
                    <td style={{ padding: '8px', borderBottom: '1px solid #f0f0f0' }}><span className={`badge ${i.status === 'LOW_STOCK' ? 'badge-warning' : 'badge-danger'}`}>{i.status?.replace('_', ' ')}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {diseases.length > 0 && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">🦠 Recent Disease Reports</span>
            <Link to="/diseases" className="btn btn-secondary btn-sm">View All</Link>
          </div>
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Crop</th><th>Disease</th><th>Severity</th><th>Status</th><th>Region</th></tr></thead>
              <tbody>
                {diseases.map(d => (
                  <tr key={d.id}>
                    <td>{d.cropName}</td><td>{d.diseaseName}</td>
                    <td><span className={`badge ${d.severity === 'CRITICAL' ? 'badge-danger' : d.severity === 'HIGH' ? 'badge-warning' : 'badge-success'}`}>{d.severity}</span></td>
                    <td><span className={`badge ${d.status === 'ACTIVE' ? 'badge-warning' : 'badge-success'}`}>{d.status}</span></td>
                    <td>{d.affectedRegion || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {diseases.length === 0 && crops.length === 0 && inventory.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '60px' }}>
          <div style={{ fontSize: '4rem', marginBottom: '16px' }}>🌱</div>
          <h3 style={{ color: '#1b5e20', marginBottom: '8px' }}>Start using SmartAgri</h3>
          <p style={{ color: '#777', marginBottom: '20px' }}>Track your crops, manage inventory, get disease alerts and market prices!</p>
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/crops" className="btn btn-primary">Add Crop 🌱</Link>
            <Link to="/inventory" className="btn btn-secondary">Add Inventory 📦</Link>
            <Link to="/market" className="btn btn-secondary">Market Prices 💹</Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
