import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { soilAPI } from '../services/api';
import { useAuth } from '../services/AuthContext';

const soilTypes = ['CLAY', 'LOAMY', 'SANDY', 'SILT', 'PEAT', 'CHALK'];
const empty = { location: '', district: '', phLevel: '', nitrogenLevel: '', phosphorusLevel: '', potassiumLevel: '', organicMatter: '', moistureLevel: '', soilType: 'LOAMY', recommendedCrops: '', fertilizerRecommendations: '', remarks: '' };

const SoilPage = () => {
  const { farmer } = useAuth();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);

  const load = async () => {
    try { const res = await soilAPI.getAll(); setData(res.data); }
    catch { toast.error('Failed to load soil data'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(empty); setEditing(null); setShowModal(true); };
  const openEdit = (s) => {
    setForm({ ...s, recommendedCrops: s.recommendedCrops?.join(', ') || '', fertilizerRecommendations: s.fertilizerRecommendations?.join(', ') || '' });
    setEditing(s.id); setShowModal(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    const payload = {
      ...form, farmerId: farmer?.id,
      phLevel: +form.phLevel, nitrogenLevel: +form.nitrogenLevel, phosphorusLevel: +form.phosphorusLevel,
      potassiumLevel: +form.potassiumLevel, organicMatter: +form.organicMatter, moistureLevel: +form.moistureLevel,
      recommendedCrops: form.recommendedCrops.split(',').map(c => c.trim()).filter(Boolean),
      fertilizerRecommendations: form.fertilizerRecommendations.split(',').map(c => c.trim()).filter(Boolean),
    };
    try {
      if (editing) { await soilAPI.update(editing, payload); toast.success('Soil report updated'); }
      else { await soilAPI.create(payload); toast.success('Soil report added'); }
      setShowModal(false); load();
    } catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete?')) return;
    try { await soilAPI.delete(id); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  const healthColor = { EXCELLENT: '#2e7d32', GOOD: '#558b2f', FAIR: '#f57f17', POOR: '#c62828' };

  return (
    <div>
      <div className="page-header">
        <h1>🧪 Soil Health & Fertilizer Recommendations</h1>
        <p>Monitor soil health parameters and get crop/fertilizer recommendations</p>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Soil Health Reports</span>
          <button className="btn btn-primary" onClick={openAdd}>+ Add Soil Report</button>
        </div>

        {loading ? <p>Loading...</p> : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
            {data.length === 0 ? (
              <p style={{ color: '#999', gridColumn: '1/-1', textAlign: 'center', padding: '40px' }}>No soil reports yet.</p>
            ) : data.map(s => (
              <div key={s.id} className="card" style={{ margin: 0, borderLeft: `4px solid ${healthColor[s.healthStatus] || '#888'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <div>
                    <h3 style={{ color: '#1b5e20' }}>{s.location}</h3>
                    <p style={{ color: '#666', fontSize: '0.85rem' }}>{s.district}</p>
                  </div>
                  <span className={`badge ${s.healthStatus === 'EXCELLENT' || s.healthStatus === 'GOOD' ? 'badge-success' : s.healthStatus === 'FAIR' ? 'badge-warning' : 'badge-danger'}`}>{s.healthStatus}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '12px' }}>
                  {[['pH', s.phLevel], ['N (ppm)', s.nitrogenLevel], ['P (ppm)', s.phosphorusLevel], ['K (ppm)', s.potassiumLevel], ['Organic %', s.organicMatter], ['Moisture %', s.moistureLevel]].map(([k, v]) => (
                    <div key={k} style={{ background: '#f5f5f5', padding: '8px', borderRadius: '6px', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.75rem', color: '#888' }}>{k}</div>
                      <div style={{ fontWeight: '700', color: '#333' }}>{v}</div>
                    </div>
                  ))}
                </div>
                <div style={{ fontSize: '0.85rem', marginBottom: '6px' }}><strong>Soil Type:</strong> {s.soilType}</div>
                {s.recommendedCrops?.length > 0 && (
                  <div style={{ fontSize: '0.85rem', marginBottom: '6px' }}>
                    <strong>Recommended Crops:</strong> {s.recommendedCrops.join(', ')}
                  </div>
                )}
                {s.fertilizerRecommendations?.length > 0 && (
                  <div style={{ fontSize: '0.85rem', padding: '8px', background: '#e8f5e9', borderRadius: '6px', marginBottom: '10px' }}>
                    <strong>Fertilizers:</strong> {s.fertilizerRecommendations.join(', ')}
                  </div>
                )}
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => openEdit(s)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)}>Delete</button>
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
              <span className="modal-title">{editing ? 'Edit Soil Report' : 'Add Soil Report'}</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Location</label><input className="form-control" name="location" value={form.location} onChange={handleChange} placeholder="Field location" /></div>
              <div className="form-group"><label>District</label><input className="form-control" name="district" value={form.district} onChange={handleChange} placeholder="District" /></div>
            </div>
            <div className="form-group"><label>Soil Type</label>
              <select className="form-control" name="soilType" value={form.soilType} onChange={handleChange}>
                {soilTypes.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-row">
              <div className="form-group"><label>pH Level</label><input className="form-control" type="number" step="0.1" name="phLevel" value={form.phLevel} onChange={handleChange} placeholder="6.5" /></div>
              <div className="form-group"><label>Nitrogen (ppm)</label><input className="form-control" type="number" name="nitrogenLevel" value={form.nitrogenLevel} onChange={handleChange} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Phosphorus (ppm)</label><input className="form-control" type="number" name="phosphorusLevel" value={form.phosphorusLevel} onChange={handleChange} /></div>
              <div className="form-group"><label>Potassium (ppm)</label><input className="form-control" type="number" name="potassiumLevel" value={form.potassiumLevel} onChange={handleChange} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Organic Matter (%)</label><input className="form-control" type="number" step="0.1" name="organicMatter" value={form.organicMatter} onChange={handleChange} /></div>
              <div className="form-group"><label>Moisture Level (%)</label><input className="form-control" type="number" name="moistureLevel" value={form.moistureLevel} onChange={handleChange} /></div>
            </div>
            <div className="form-group"><label>Recommended Crops (comma separated)</label><input className="form-control" name="recommendedCrops" value={form.recommendedCrops} onChange={handleChange} placeholder="Rice, Wheat, Sugarcane" /></div>
            <div className="form-group"><label>Fertilizer Recommendations (comma separated)</label><input className="form-control" name="fertilizerRecommendations" value={form.fertilizerRecommendations} onChange={handleChange} placeholder="Urea, DAP, Potash" /></div>
            <div className="form-group"><label>Remarks</label><textarea className="form-control" name="remarks" value={form.remarks} onChange={handleChange} rows={2} /></div>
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

export default SoilPage;
