import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { diseaseAPI } from '../services/api';
import { useAuth } from '../services/AuthContext';

const severityOptions = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const statusOptions = ['ACTIVE', 'MONITORING', 'RESOLVED'];

const empty = { cropName: '', diseaseName: '', severity: 'MEDIUM', symptoms: '', cause: '', treatments: '', preventiveMeasures: '', affectedRegion: '', status: 'ACTIVE', imageUrl: '' };

const DiseasePage = () => {
  const { farmer } = useAuth();
  const [diseases, setDiseases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const [filter, setFilter] = useState('ALL');

  const load = async () => {
    try {
      const res = filter === 'ALL' ? await diseaseAPI.getAll() : await diseaseAPI.getActive();
      setDiseases(res.data);
    } catch { toast.error('Failed to load diseases'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filter]);

  const openAdd = () => { setForm(empty); setEditing(null); setShowModal(true); };
  const openEdit = (d) => {
    setForm({ ...d, treatments: d.treatments?.join(', ') || '', preventiveMeasures: d.preventiveMeasures?.join(', ') || '' });
    setEditing(d.id);
    setShowModal(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    const payload = {
      ...form,
      treatments: form.treatments.split(',').map(t => t.trim()).filter(Boolean),
      preventiveMeasures: form.preventiveMeasures.split(',').map(t => t.trim()).filter(Boolean),
      reportedBy: farmer?.id
    };
    try {
      if (editing) {
        await diseaseAPI.update(editing, payload);
        toast.success('Disease report updated');
      } else {
        await diseaseAPI.create(payload);
        toast.success('Disease reported successfully');
      }
      setShowModal(false);
      load();
    } catch (e) { toast.error(e.response?.data?.error || 'Failed to save'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this report?')) return;
    try {
      await diseaseAPI.delete(id);
      toast.success('Deleted');
      load();
    } catch { toast.error('Delete failed'); }
  };

  const severityBadge = (s) => {
    const map = { LOW: 'badge-success', MEDIUM: 'badge-info', HIGH: 'badge-warning', CRITICAL: 'badge-danger' };
    return <span className={`badge ${map[s] || 'badge-secondary'}`}>{s}</span>;
  };

  return (
    <div>
      <div className="page-header">
        <h1>🦠 Crop Disease Management</h1>
        <p>Report and track crop diseases, pest attacks and treatment plans</p>
      </div>

      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <select className="form-control" style={{ width: 'auto' }} value={filter} onChange={e => setFilter(e.target.value)}>
              <option value="ALL">All Reports</option>
              <option value="ACTIVE">Active Only</option>
            </select>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>+ Report Disease</button>
        </div>

        {loading ? <p>Loading...</p> : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Crop</th><th>Disease</th><th>Severity</th><th>Symptoms</th><th>Status</th><th>Region</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {diseases.length === 0 ? (
                  <tr><td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#999' }}>No disease reports found. Click "Report Disease" to add one.</td></tr>
                ) : diseases.map(d => (
                  <tr key={d.id}>
                    <td><strong>{d.cropName}</strong></td>
                    <td>{d.diseaseName}</td>
                    <td>{severityBadge(d.severity)}</td>
                    <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.symptoms}</td>
                    <td><span className={`badge ${d.status === 'ACTIVE' ? 'badge-warning' : d.status === 'RESOLVED' ? 'badge-success' : 'badge-info'}`}>{d.status}</span></td>
                    <td>{d.affectedRegion || '-'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(d)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(d.id)}>Delete</button>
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
              <span className="modal-title">{editing ? 'Edit Disease Report' : 'Report New Disease'}</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Crop Name *</label>
                <input className="form-control" name="cropName" value={form.cropName} onChange={handleChange} placeholder="e.g. Rice, Wheat" />
              </div>
              <div className="form-group">
                <label>Disease Name *</label>
                <input className="form-control" name="diseaseName" value={form.diseaseName} onChange={handleChange} placeholder="e.g. Blast, Rust" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Severity</label>
                <select className="form-control" name="severity" value={form.severity} onChange={handleChange}>
                  {severityOptions.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select className="form-control" name="status" value={form.status} onChange={handleChange}>
                  {statusOptions.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Symptoms</label>
              <textarea className="form-control" name="symptoms" value={form.symptoms} onChange={handleChange} rows={2} placeholder="Describe visible symptoms" />
            </div>
            <div className="form-group">
              <label>Cause</label>
              <input className="form-control" name="cause" value={form.cause} onChange={handleChange} placeholder="Fungal, bacterial, viral, pest..." />
            </div>
            <div className="form-group">
              <label>Treatments (comma separated)</label>
              <input className="form-control" name="treatments" value={form.treatments} onChange={handleChange} placeholder="Fungicide spray, Remove infected plants..." />
            </div>
            <div className="form-group">
              <label>Preventive Measures (comma separated)</label>
              <input className="form-control" name="preventiveMeasures" value={form.preventiveMeasures} onChange={handleChange} placeholder="Crop rotation, Proper drainage..." />
            </div>
            <div className="form-group">
              <label>Affected Region</label>
              <input className="form-control" name="affectedRegion" value={form.affectedRegion} onChange={handleChange} placeholder="Village/District name" />
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit}>{editing ? 'Update' : 'Report'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DiseasePage;
