import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { consultationAPI } from '../services/api';
import { useAuth } from '../services/AuthContext';

const priorities = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
const empty = { subject: '', query: '', priority: 'MEDIUM', expertSpecialization: '' };

const ConsultationPage = () => {
  const { farmer } = useAuth();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showRespond, setShowRespond] = useState(null);
  const [form, setForm] = useState(empty);
  const [response, setResponse] = useState('');
  const [expertName, setExpertName] = useState('');
  const [filter, setFilter] = useState('ALL');

  const load = async () => {
    try {
      const res = filter === 'PENDING' ? await consultationAPI.getPending() : await consultationAPI.getAll();
      setData(res.data);
    } catch { toast.error('Failed to load consultations'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filter]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    const payload = { ...form, farmerId: farmer?.id, farmerName: farmer?.name };
    try {
      await consultationAPI.create(payload);
      toast.success('Query submitted! An expert will respond soon.');
      setShowModal(false); setForm(empty); load();
    } catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
  };

  const handleRespond = async () => {
    try {
      await consultationAPI.respond(showRespond, { response, expertName });
      toast.success('Response submitted!');
      setShowRespond(null); setResponse(''); setExpertName(''); load();
    } catch (e) { toast.error('Failed to submit response'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete?')) return;
    try { await consultationAPI.delete(id); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  const priorityColor = { LOW: 'badge-secondary', MEDIUM: 'badge-info', HIGH: 'badge-warning', URGENT: 'badge-danger' };
  const statusColor = { PENDING: 'badge-warning', RESPONDED: 'badge-success', CLOSED: 'badge-secondary' };

  return (
    <div>
      <div className="page-header">
        <h1>👨‍💼 Expert Consultation</h1>
        <p>Get guidance from agricultural experts on crops, diseases, soil, and more</p>
      </div>

      <div className="card">
        <div className="card-header">
          <select className="form-control" style={{ width: 'auto' }} value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="ALL">All Queries</option>
            <option value="PENDING">Pending Only</option>
          </select>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Ask Expert</button>
        </div>

        {loading ? <p>Loading...</p> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {data.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px', color: '#999' }}>
                <div style={{ fontSize: '3rem', marginBottom: '12px' }}>👨‍💼</div>
                <p>No consultations yet. Click "Ask Expert" to get help!</p>
              </div>
            ) : data.map(c => (
              <div key={c.id} className="card" style={{ margin: 0, borderLeft: `4px solid ${c.status === 'RESPONDED' ? '#2e7d32' : '#f57f17'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <div>
                    <h3 style={{ color: '#1b5e20', marginBottom: '4px' }}>{c.subject}</h3>
                    <div style={{ fontSize: '0.85rem', color: '#888' }}>By {c.farmerName} • {c.expertSpecialization && `Seeking: ${c.expertSpecialization} expert`}</div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <span className={`badge ${priorityColor[c.priority]}`}>{c.priority}</span>
                    <span className={`badge ${statusColor[c.status]}`}>{c.status}</span>
                  </div>
                </div>
                <div style={{ background: '#f9f9f9', padding: '12px', borderRadius: '8px', marginBottom: '10px' }}>
                  <strong style={{ fontSize: '0.85rem', color: '#555' }}>Question:</strong>
                  <p style={{ marginTop: '4px', color: '#333' }}>{c.query}</p>
                </div>
                {c.response && (
                  <div style={{ background: '#e8f5e9', padding: '12px', borderRadius: '8px', marginBottom: '10px' }}>
                    <strong style={{ fontSize: '0.85rem', color: '#2e7d32' }}>Expert Response ({c.expertName}):</strong>
                    <p style={{ marginTop: '4px', color: '#333' }}>{c.response}</p>
                  </div>
                )}
                <div style={{ display: 'flex', gap: '8px' }}>
                  {c.status === 'PENDING' && (
                    <button className="btn btn-primary btn-sm" onClick={() => setShowRespond(c.id)}>Respond</button>
                  )}
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Ask Expert Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Ask an Agricultural Expert</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="form-group"><label>Subject</label><input className="form-control" name="subject" value={form.subject} onChange={handleChange} placeholder="e.g. Rice blast treatment" /></div>
            <div className="form-group"><label>Expert Specialization (optional)</label><input className="form-control" name="expertSpecialization" value={form.expertSpecialization} onChange={handleChange} placeholder="e.g. Crop pathologist, Soil scientist" /></div>
            <div className="form-group"><label>Priority</label>
              <select className="form-control" name="priority" value={form.priority} onChange={handleChange}>
                {priorities.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Your Question</label><textarea className="form-control" name="query" value={form.query} onChange={handleChange} rows={4} placeholder="Describe your problem in detail..." /></div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit}>Submit Query</button>
            </div>
          </div>
        </div>
      )}

      {/* Respond Modal */}
      {showRespond && (
        <div className="modal-overlay" onClick={() => setShowRespond(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Submit Expert Response</span>
              <button className="modal-close" onClick={() => setShowRespond(null)}>×</button>
            </div>
            <div className="form-group"><label>Expert Name</label><input className="form-control" value={expertName} onChange={e => setExpertName(e.target.value)} placeholder="Your name" /></div>
            <div className="form-group"><label>Response</label><textarea className="form-control" value={response} onChange={e => setResponse(e.target.value)} rows={5} placeholder="Provide detailed guidance..." /></div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowRespond(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleRespond}>Submit Response</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConsultationPage;
