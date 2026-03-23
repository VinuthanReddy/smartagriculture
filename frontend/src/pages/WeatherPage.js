import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { weatherAPI } from '../services/api';

const conditions = ['SUNNY', 'PARTLY_CLOUDY', 'CLOUDY', 'RAINY', 'STORMY', 'FOGGY', 'WINDY'];
const forecastTypes = ['CURRENT', 'DAILY', 'WEEKLY'];
const empty = { location: '', district: '', state: '', temperature: '', humidity: '', rainfall: '', windSpeed: '', weatherCondition: 'SUNNY', forecastType: 'CURRENT', agriculturalAdvisory: '', sowingAdvisory: '', irrigationAdvisory: '' };

const WeatherPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);

  const load = async () => {
    try { const res = await weatherAPI.getAll(); setData(res.data); }
    catch { toast.error('Failed to load weather data'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(empty); setEditing(null); setShowModal(true); };
  const openEdit = (w) => { setForm(w); setEditing(w.id); setShowModal(true); };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    const payload = { ...form, temperature: +form.temperature, humidity: +form.humidity, rainfall: +form.rainfall, windSpeed: +form.windSpeed };
    try {
      if (editing) { await weatherAPI.update(editing, payload); toast.success('Weather data updated'); }
      else { await weatherAPI.create(payload); toast.success('Weather data added'); }
      setShowModal(false); load();
    } catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete?')) return;
    try { await weatherAPI.delete(id); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  const conditionIcon = (c) => {
    const icons = { SUNNY: '☀️', PARTLY_CLOUDY: '⛅', CLOUDY: '☁️', RAINY: '🌧️', STORMY: '⛈️', FOGGY: '🌫️', WINDY: '💨' };
    return icons[c] || '🌤️';
  };

  return (
    <div>
      <div className="page-header">
        <h1>🌤️ Weather Insights</h1>
        <p>Track weather conditions and get agricultural advisories</p>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Weather Records</span>
          <button className="btn btn-primary" onClick={openAdd}>+ Add Weather Data</button>
        </div>

        {loading ? <p>Loading...</p> : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
            {data.length === 0 ? (
              <p style={{ color: '#999', gridColumn: '1/-1', textAlign: 'center', padding: '40px' }}>No weather data yet.</p>
            ) : data.map(w => (
              <div key={w.id} className="card" style={{ margin: 0, border: '1px solid #e8f5e9' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: '2.5rem' }}>{conditionIcon(w.weatherCondition)}</div>
                    <h3 style={{ color: '#1b5e20', marginTop: '8px' }}>{w.location}</h3>
                    <p style={{ color: '#666', fontSize: '0.85rem' }}>{w.district}, {w.state}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#c62828' }}>{w.temperature}°C</div>
                    <span className="badge badge-info">{w.forecastType}</span>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '12px', padding: '12px', background: '#f9f9f9', borderRadius: '8px' }}>
                  <div><span style={{ color: '#888', fontSize: '0.8rem' }}>💧 Humidity</span><br /><strong>{w.humidity}%</strong></div>
                  <div><span style={{ color: '#888', fontSize: '0.8rem' }}>🌧️ Rainfall</span><br /><strong>{w.rainfall}mm</strong></div>
                  <div><span style={{ color: '#888', fontSize: '0.8rem' }}>💨 Wind</span><br /><strong>{w.windSpeed}km/h</strong></div>
                  <div><span style={{ color: '#888', fontSize: '0.8rem' }}>🌿 Condition</span><br /><strong>{w.weatherCondition}</strong></div>
                </div>
                {w.agriculturalAdvisory && (
                  <div style={{ marginTop: '10px', padding: '10px', background: '#e8f5e9', borderRadius: '8px', fontSize: '0.85rem', color: '#2e7d32' }}>
                    📢 {w.agriculturalAdvisory}
                  </div>
                )}
                <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => openEdit(w)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(w.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{editing ? 'Edit Weather Data' : 'Add Weather Data'}</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Location</label><input className="form-control" name="location" value={form.location} onChange={handleChange} placeholder="Location name" /></div>
              <div className="form-group"><label>District</label><input className="form-control" name="district" value={form.district} onChange={handleChange} placeholder="District" /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>State</label><input className="form-control" name="state" value={form.state} onChange={handleChange} placeholder="State" /></div>
              <div className="form-group"><label>Condition</label>
                <select className="form-control" name="weatherCondition" value={form.weatherCondition} onChange={handleChange}>
                  {conditions.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Temperature (°C)</label><input className="form-control" type="number" name="temperature" value={form.temperature} onChange={handleChange} /></div>
              <div className="form-group"><label>Humidity (%)</label><input className="form-control" type="number" name="humidity" value={form.humidity} onChange={handleChange} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Rainfall (mm)</label><input className="form-control" type="number" name="rainfall" value={form.rainfall} onChange={handleChange} /></div>
              <div className="form-group"><label>Wind Speed (km/h)</label><input className="form-control" type="number" name="windSpeed" value={form.windSpeed} onChange={handleChange} /></div>
            </div>
            <div className="form-group"><label>Forecast Type</label>
              <select className="form-control" name="forecastType" value={form.forecastType} onChange={handleChange}>
                {forecastTypes.map(f => <option key={f}>{f}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Agricultural Advisory</label><textarea className="form-control" name="agriculturalAdvisory" value={form.agriculturalAdvisory} onChange={handleChange} rows={2} placeholder="General advisory for farmers" /></div>
            <div className="form-group"><label>Sowing Advisory</label><input className="form-control" name="sowingAdvisory" value={form.sowingAdvisory} onChange={handleChange} placeholder="Advice on sowing" /></div>
            <div className="form-group"><label>Irrigation Advisory</label><input className="form-control" name="irrigationAdvisory" value={form.irrigationAdvisory} onChange={handleChange} placeholder="Advice on irrigation" /></div>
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

export default WeatherPage;
