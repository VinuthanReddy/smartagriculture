import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { cropAPI } from '../services/api';
import { useAuth } from '../services/AuthContext';

const seasons = ['KHARIF', 'RABI', 'ZAID'];
const stages = ['SOWING', 'GERMINATION', 'VEGETATIVE', 'FLOWERING', 'MATURITY', 'HARVESTED'];
const statuses = ['ACTIVE', 'HARVESTED', 'FAILED', 'ABANDONED'];

const empty = {
  cropName: '', variety: '', season: 'KHARIF', fieldLocation: '', areaAcres: '',
  sowingDate: '', expectedHarvestDate: '', actualHarvestDate: '', growthStage: 'SOWING',
  status: 'ACTIVE', expectedYieldKg: '', actualYieldKg: '', sellingPricePerKg: '',
  qualityGrade: 'A', seedCostRs: '', fertilizerCostRs: '', irrigationCostRs: '', laborCostRs: '', notes: ''
};

const stageColor = { SOWING: '#1565c0', GERMINATION: '#2e7d32', VEGETATIVE: '#558b2f', FLOWERING: '#f57f17', MATURITY: '#e65100', HARVESTED: '#4a148c' };

const CropPage = () => {
  const { farmer } = useAuth();
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [filter, setFilter] = useState('ALL');

  const load = async () => {
    try {
      const res = filter === 'ALL' ? await cropAPI.getAll() : await cropAPI.getByStatus(filter);
      setCrops(res.data);
    } catch { toast.error('Failed to load crops'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filter]);

  const openAdd = () => { setForm(empty); setEditing(null); setShowModal(true); };
  const openEdit = (c) => {
    setForm({ ...c, notes: c.notes?.join(', ') || '' });
    setEditing(c.id); setShowModal(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    const payload = {
      ...form, farmerId: farmer?.id, farmerName: farmer?.name,
      areaAcres: +form.areaAcres, expectedYieldKg: +form.expectedYieldKg,
      actualYieldKg: +form.actualYieldKg, sellingPricePerKg: +form.sellingPricePerKg,
      seedCostRs: +form.seedCostRs, fertilizerCostRs: +form.fertilizerCostRs,
      irrigationCostRs: +form.irrigationCostRs, laborCostRs: +form.laborCostRs,
      notes: form.notes ? form.notes.split(',').map(n => n.trim()).filter(Boolean) : []
    };
    try {
      if (editing) { await cropAPI.update(editing, payload); toast.success('Crop updated'); }
      else { await cropAPI.create(payload); toast.success('Crop added'); }
      setShowModal(false); load();
    } catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this crop record?')) return;
    try { await cropAPI.delete(id); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  return (
    <div>
      <div className="page-header">
        <h1>🌾 Crop Management & Yield Recording</h1>
        <p>Track crops from sowing to harvest with profit/loss analysis</p>
      </div>
      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', gap: '8px' }}>
            {['ALL', 'ACTIVE', 'HARVESTED', 'FAILED'].map(f => (
              <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilter(f)}>{f}</button>
            ))}
          </div>
          <button className="btn btn-primary" onClick={openAdd}>+ Add Crop</button>
        </div>
        {loading ? <p>Loading...</p> : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '16px' }}>
            {crops.length === 0 ? (
              <p style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: '#999' }}>No crops found.</p>
            ) : crops.map(c => {
              const cost = (c.seedCostRs||0) + (c.fertilizerCostRs||0) + (c.irrigationCostRs||0) + (c.laborCostRs||0);
              const revenue = (c.actualYieldKg||0) * (c.sellingPricePerKg||0);
              const profit = revenue - cost;
              return (
                <div key={c.id} className="card" style={{ margin: 0, borderTop: `4px solid ${stageColor[c.growthStage] || '#ccc'}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <div>
                      <h3 style={{ color: '#1b5e20' }}>{c.cropName}</h3>
                      <p style={{ fontSize: '0.82rem', color: '#888' }}>{c.variety} • {c.season} • {c.areaAcres} acres</p>
                    </div>
                    <span className={`badge ${c.status === 'ACTIVE' ? 'badge-success' : c.status === 'HARVESTED' ? 'badge-info' : 'badge-danger'}`}>{c.status}</span>
                  </div>
                  <div style={{ marginBottom: '10px' }}>
                    <span style={{ padding: '3px 10px', borderRadius: '20px', background: stageColor[c.growthStage] + '22', color: stageColor[c.growthStage], fontSize: '0.78rem', fontWeight: 600 }}>
                      📊 {c.growthStage}
                    </span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '0.83rem', marginBottom: '10px' }}>
                    <div>🌱 Sown: <strong>{c.sowingDate || '-'}</strong></div>
                    <div>📅 Harvest: <strong>{c.expectedHarvestDate || '-'}</strong></div>
                    <div>📦 Expected: <strong>{c.expectedYieldKg || 0} kg</strong></div>
                    <div>✅ Actual: <strong>{c.actualYieldKg || 0} kg</strong></div>
                  </div>
                  {(c.actualYieldKg > 0 || c.seedCostRs > 0) && (
                    <div style={{ padding: '8px', background: profit >= 0 ? '#e8f5e9' : '#ffebee', borderRadius: '8px', marginBottom: '10px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '4px', textAlign: 'center', fontSize: '0.8rem' }}>
                      <div><div style={{ color: '#888' }}>Revenue</div><strong style={{ color: '#2e7d32' }}>₹{revenue.toFixed(0)}</strong></div>
                      <div><div style={{ color: '#888' }}>Cost</div><strong style={{ color: '#c62828' }}>₹{cost.toFixed(0)}</strong></div>
                      <div><div style={{ color: '#888' }}>P&L</div><strong style={{ color: profit >= 0 ? '#2e7d32' : '#c62828' }}>{profit >= 0 ? '+' : ''}₹{profit.toFixed(0)}</strong></div>
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => openEdit(c)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id)}>Delete</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: '640px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{editing ? 'Edit Crop' : 'Add New Crop'}</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <p style={{ color: '#2e7d32', fontWeight: 600, marginBottom: '10px' }}>📋 Basic Info</p>
            <div className="form-row">
              <div className="form-group"><label>Crop Name</label><input className="form-control" name="cropName" value={form.cropName} onChange={handleChange} placeholder="e.g. Rice" /></div>
              <div className="form-group"><label>Variety</label><input className="form-control" name="variety" value={form.variety} onChange={handleChange} placeholder="e.g. IR-64" /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Season</label><select className="form-control" name="season" value={form.season} onChange={handleChange}>{seasons.map(s => <option key={s}>{s}</option>)}</select></div>
              <div className="form-group"><label>Field Location</label><input className="form-control" name="fieldLocation" value={form.fieldLocation} onChange={handleChange} placeholder="Plot name" /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Area (Acres)</label><input className="form-control" type="number" step="0.1" name="areaAcres" value={form.areaAcres} onChange={handleChange} /></div>
              <div className="form-group"><label>Growth Stage</label><select className="form-control" name="growthStage" value={form.growthStage} onChange={handleChange}>{stages.map(s => <option key={s}>{s}</option>)}</select></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Sowing Date</label><input className="form-control" type="date" name="sowingDate" value={form.sowingDate} onChange={handleChange} /></div>
              <div className="form-group"><label>Expected Harvest</label><input className="form-control" type="date" name="expectedHarvestDate" value={form.expectedHarvestDate} onChange={handleChange} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Status</label><select className="form-control" name="status" value={form.status} onChange={handleChange}>{statuses.map(s => <option key={s}>{s}</option>)}</select></div>
              <div className="form-group"><label>Actual Harvest Date</label><input className="form-control" type="date" name="actualHarvestDate" value={form.actualHarvestDate} onChange={handleChange} /></div>
            </div>
            <p style={{ color: '#2e7d32', fontWeight: 600, margin: '12px 0 10px' }}>📦 Yield Recording</p>
            <div className="form-row">
              <div className="form-group"><label>Expected Yield (kg)</label><input className="form-control" type="number" name="expectedYieldKg" value={form.expectedYieldKg} onChange={handleChange} /></div>
              <div className="form-group"><label>Actual Yield (kg)</label><input className="form-control" type="number" name="actualYieldKg" value={form.actualYieldKg} onChange={handleChange} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Selling Price (₹/kg)</label><input className="form-control" type="number" step="0.01" name="sellingPricePerKg" value={form.sellingPricePerKg} onChange={handleChange} /></div>
              <div className="form-group"><label>Quality Grade</label><select className="form-control" name="qualityGrade" value={form.qualityGrade} onChange={handleChange}><option value="A">Grade A</option><option value="B">Grade B</option><option value="C">Grade C</option></select></div>
            </div>
            <p style={{ color: '#2e7d32', fontWeight: 600, margin: '12px 0 10px' }}>💰 Input Costs (₹)</p>
            <div className="form-row">
              <div className="form-group"><label>Seed Cost</label><input className="form-control" type="number" name="seedCostRs" value={form.seedCostRs} onChange={handleChange} /></div>
              <div className="form-group"><label>Fertilizer Cost</label><input className="form-control" type="number" name="fertilizerCostRs" value={form.fertilizerCostRs} onChange={handleChange} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Irrigation Cost</label><input className="form-control" type="number" name="irrigationCostRs" value={form.irrigationCostRs} onChange={handleChange} /></div>
              <div className="form-group"><label>Labor Cost</label><input className="form-control" type="number" name="laborCostRs" value={form.laborCostRs} onChange={handleChange} /></div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit}>{editing ? 'Update' : 'Add Crop'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CropPage;
