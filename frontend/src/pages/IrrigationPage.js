import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { irrigationAPI } from '../services/api';
import { useAuth } from '../services/AuthContext';

const methods = ['DRIP', 'SPRINKLER', 'FLOOD', 'FURROW', 'SUBSURFACE'];
const frequencies = ['DAILY', 'WEEKLY', 'BI_WEEKLY', 'MONTHLY'];
const statusOptions = ['PENDING', 'COMPLETED', 'SKIPPED'];
const moistureOptions = ['DRY', 'ADEQUATE', 'WET'];
const empty = { cropName: '', fieldLocation: '', fieldAreaAcres: '', irrigationMethod: 'DRIP', waterRequirementLiters: '', scheduledDate: '', scheduledTime: '06:00', frequency: 'WEEKLY', status: 'PENDING', soilMoistureStatus: 'DRY', notes: '' };

const IrrigationPage = () => {
  const { farmer } = useAuth();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);

  const load = async () => {
    try { const res = await irrigationAPI.getAll(); setData(res.data); }
    catch { toast.error('Failed to load schedules'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(empty); setEditing(null); setShowModal(true); };
  const openEdit = (s) => { setForm({ ...s, scheduledDate: s.scheduledDate || '' }); setEditing(s.id); setShowModal(true); };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    const payload = { ...form, farmerId: farmer?.id, fieldAreaAcres: +form.fieldAreaAcres, waterRequirementLiters: +form.waterRequirementLiters };
    try {
      if (editing) { await irrigationAPI.update(editing, payload); toast.success('Schedule updated'); }
      else { await irrigationAPI.create(payload); toast.success('Schedule created'); }
      setShowModal(false); load();
    } catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete?')) return;
    try { await irrigationAPI.delete(id); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  const methodIcon = { DRIP: '💧', SPRINKLER: '🚿', FLOOD: '🌊', FURROW: '🚜', SUBSURFACE: '⬇️' };

  return (
    <div>
      <div className="page-header">
        <h1>💧 Irrigation Management</h1>
        <p>Schedule and manage smart irrigation for optimal water usage</p>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Irrigation Schedules</span>
          <button className="btn btn-primary" onClick={openAdd}>+ Create Schedule</button>
        </div>

        {loading ? <p>Loading...</p> : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Crop</th><th>Location</th><th>Method</th><th>Water (L)</th><th>Date</th><th>Frequency</th><th>Moisture</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {data.length === 0 ? (
                  <tr><td colSpan={9} style={{ textAlign: 'center', padding: '40px', color: '#999' }}>No schedules yet. Click "Create Schedule" to start.</td></tr>
                ) : data.map(s => (
                  <tr key={s.id}>
                    <td><strong>{s.cropName}</strong></td>
                    <td>{s.fieldLocation}<br /><span style={{ fontSize: '0.8rem', color: '#888' }}>{s.fieldAreaAcres} acres</span></td>
                    <td>{methodIcon[s.irrigationMethod]} {s.irrigationMethod}</td>
                    <td>{s.waterRequirementLiters?.toLocaleString()}</td>
                    <td>{s.scheduledDate}<br /><span style={{ fontSize: '0.8rem', color: '#888' }}>{s.scheduledTime}</span></td>
                    <td>{s.frequency}</td>
                    <td><span className={`badge ${s.soilMoistureStatus === 'DRY' ? 'badge-warning' : s.soilMoistureStatus === 'WET' ? 'badge-info' : 'badge-success'}`}>{s.soilMoistureStatus}</span></td>
                    <td><span className={`badge ${s.status === 'COMPLETED' ? 'badge-success' : s.status === 'SKIPPED' ? 'badge-danger' : 'badge-warning'}`}>{s.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(s)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.id)}>Delete</button>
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
              <span className="modal-title">{editing ? 'Edit Schedule' : 'Create Irrigation Schedule'}</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Crop Name</label><input className="form-control" name="cropName" value={form.cropName} onChange={handleChange} placeholder="e.g. Rice" /></div>
              <div className="form-group"><label>Field Location</label><input className="form-control" name="fieldLocation" value={form.fieldLocation} onChange={handleChange} placeholder="Field name/ID" /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Field Area (acres)</label><input className="form-control" type="number" step="0.1" name="fieldAreaAcres" value={form.fieldAreaAcres} onChange={handleChange} /></div>
              <div className="form-group"><label>Water Requirement (L)</label><input className="form-control" type="number" name="waterRequirementLiters" value={form.waterRequirementLiters} onChange={handleChange} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Irrigation Method</label>
                <select className="form-control" name="irrigationMethod" value={form.irrigationMethod} onChange={handleChange}>
                  {methods.map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Frequency</label>
                <select className="form-control" name="frequency" value={form.frequency} onChange={handleChange}>
                  {frequencies.map(f => <option key={f}>{f}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Scheduled Date</label><input className="form-control" type="date" name="scheduledDate" value={form.scheduledDate} onChange={handleChange} /></div>
              <div className="form-group"><label>Scheduled Time</label><input className="form-control" type="time" name="scheduledTime" value={form.scheduledTime} onChange={handleChange} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Soil Moisture</label>
                <select className="form-control" name="soilMoistureStatus" value={form.soilMoistureStatus} onChange={handleChange}>
                  {moistureOptions.map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Status</label>
                <select className="form-control" name="status" value={form.status} onChange={handleChange}>
                  {statusOptions.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group"><label>Notes</label><textarea className="form-control" name="notes" value={form.notes} onChange={handleChange} rows={2} /></div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit}>{editing ? 'Update' : 'Create'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IrrigationPage;
