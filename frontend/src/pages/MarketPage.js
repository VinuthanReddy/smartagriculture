import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { marketAPI } from '../services/api';

const trends = ['UP', 'DOWN', 'STABLE'];
const demands = ['HIGH', 'MEDIUM', 'LOW'];
const units = ['PER_QUINTAL', 'PER_KG', 'PER_TON'];
const empty = { cropName: '', variety: '', minPrice: '', maxPrice: '', modalPrice: '', unit: 'PER_QUINTAL', market: '', district: '', state: '', priceChangePercent: '', trend: 'STABLE', demandLevel: 'MEDIUM' };

const MarketPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [search, setSearch] = useState('');

  const load = async () => {
    try { const res = await marketAPI.getAll(); setData(res.data); }
    catch { toast.error('Failed to load market data'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(empty); setEditing(null); setShowModal(true); };
  const openEdit = (m) => { setForm(m); setEditing(m.id); setShowModal(true); };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    const payload = { ...form, minPrice: +form.minPrice, maxPrice: +form.maxPrice, modalPrice: +form.modalPrice, priceChangePercent: +form.priceChangePercent };
    try {
      if (editing) { await marketAPI.update(editing, payload); toast.success('Price updated'); }
      else { await marketAPI.create(payload); toast.success('Price added'); }
      setShowModal(false); load();
    } catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete?')) return;
    try { await marketAPI.delete(id); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  const filtered = data.filter(d => d.cropName?.toLowerCase().includes(search.toLowerCase()) || d.market?.toLowerCase().includes(search.toLowerCase()));

  const trendIcon = (t) => t === 'UP' ? '📈' : t === 'DOWN' ? '📉' : '➡️';
  const trendColor = (t) => t === 'UP' ? '#2e7d32' : t === 'DOWN' ? '#c62828' : '#f57f17';

  return (
    <div>
      <div className="page-header">
        <h1>💹 Market Price Transparency</h1>
        <p>Real-time crop prices to help farmers get fair value</p>
      </div>

      <div className="card">
        <div className="card-header">
          <input className="form-control" style={{ width: '240px' }} placeholder="🔍 Search crop or market..." value={search} onChange={e => setSearch(e.target.value)} />
          <button className="btn btn-primary" onClick={openAdd}>+ Add Price</button>
        </div>

        {loading ? <p>Loading...</p> : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Crop</th><th>Variety</th><th>Min ₹</th><th>Modal ₹</th><th>Max ₹</th><th>Unit</th><th>Market</th><th>Trend</th><th>Demand</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={10} style={{ textAlign: 'center', padding: '40px', color: '#999' }}>No market data found.</td></tr>
                ) : filtered.map(m => (
                  <tr key={m.id}>
                    <td><strong>{m.cropName}</strong></td>
                    <td>{m.variety || '-'}</td>
                    <td style={{ color: '#1565c0' }}>₹{m.minPrice}</td>
                    <td style={{ fontWeight: '700', color: '#1b5e20' }}>₹{m.modalPrice}</td>
                    <td style={{ color: '#c62828' }}>₹{m.maxPrice}</td>
                    <td><span style={{ fontSize: '0.8rem', color: '#888' }}>{m.unit?.replace('_', ' ')}</span></td>
                    <td>{m.market}<br /><span style={{ fontSize: '0.78rem', color: '#888' }}>{m.district}</span></td>
                    <td style={{ color: trendColor(m.trend), fontWeight: '600' }}>{trendIcon(m.trend)} {m.priceChangePercent > 0 ? '+' : ''}{m.priceChangePercent}%</td>
                    <td><span className={`badge ${m.demandLevel === 'HIGH' ? 'badge-success' : m.demandLevel === 'LOW' ? 'badge-danger' : 'badge-warning'}`}>{m.demandLevel}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(m)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(m.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{editing ? 'Edit Price' : 'Add Market Price'}</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Crop Name</label><input className="form-control" name="cropName" value={form.cropName} onChange={handleChange} placeholder="e.g. Rice" /></div>
              <div className="form-group"><label>Variety</label><input className="form-control" name="variety" value={form.variety} onChange={handleChange} placeholder="e.g. Basmati" /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Min Price (₹)</label><input className="form-control" type="number" name="minPrice" value={form.minPrice} onChange={handleChange} /></div>
              <div className="form-group"><label>Modal Price (₹)</label><input className="form-control" type="number" name="modalPrice" value={form.modalPrice} onChange={handleChange} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Max Price (₹)</label><input className="form-control" type="number" name="maxPrice" value={form.maxPrice} onChange={handleChange} /></div>
              <div className="form-group"><label>Unit</label>
                <select className="form-control" name="unit" value={form.unit} onChange={handleChange}>
                  {units.map(u => <option key={u}>{u}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Market Name</label><input className="form-control" name="market" value={form.market} onChange={handleChange} placeholder="APMC Market" /></div>
              <div className="form-group"><label>District</label><input className="form-control" name="district" value={form.district} onChange={handleChange} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>State</label><input className="form-control" name="state" value={form.state} onChange={handleChange} /></div>
              <div className="form-group"><label>Price Change (%)</label><input className="form-control" type="number" step="0.1" name="priceChangePercent" value={form.priceChangePercent} onChange={handleChange} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Trend</label>
                <select className="form-control" name="trend" value={form.trend} onChange={handleChange}>
                  {trends.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Demand Level</label>
                <select className="form-control" name="demandLevel" value={form.demandLevel} onChange={handleChange}>
                  {demands.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit}>{editing ? 'Update' : 'Add'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MarketPage;
