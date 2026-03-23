import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { plotAPI, transactionAPI } from '../services/api';
import { useAuth } from '../services/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const soilTypes = ['CLAY', 'LOAMY', 'SANDY', 'SILT', 'PEAT'];
const irrigationSources = ['RAIN', 'WELL', 'CANAL', 'DRIP', 'BOREWELL'];
const plotStatuses = ['ACTIVE', 'FALLOW', 'UNDER_PREPARATION'];
const ownershipTypes = ['OWNED', 'LEASED', 'RENTED'];
const txTypes = ['INCOME', 'EXPENSE'];
const txCategories = { INCOME: ['CROP_SALE', 'SUBSIDY', 'LOAN', 'OTHER'], EXPENSE: ['SEED_PURCHASE', 'FERTILIZER', 'LABOR', 'EQUIPMENT', 'IRRIGATION', 'OTHER'] };
const paymentModes = ['CASH', 'UPI', 'BANK_TRANSFER', 'CHEQUE'];

const emptyPlot = { plotName: '', location: '', areaAcres: '', soilType: 'LOAMY', irrigationSource: 'RAIN', currentCrop: '', plotStatus: 'ACTIVE', ownershipType: 'OWNED', leaseCostPerSeasonRs: '', notes: '' };
const emptyTx = { type: 'INCOME', category: 'CROP_SALE', description: '', amount: '', paymentMode: 'CASH', transactionDate: '', partyName: '', notes: '' };

const FarmerPage = () => {
  const { farmer } = useAuth();
  const [tab, setTab] = useState('profile');
  const [plots, setPlots] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, netBalance: 0 });
  const [loading, setLoading] = useState(true);
  const [showPlotModal, setShowPlotModal] = useState(false);
  const [showTxModal, setShowTxModal] = useState(false);
  const [editingPlot, setEditingPlot] = useState(null);
  const [editingTx, setEditingTx] = useState(null);
  const [plotForm, setPlotForm] = useState(emptyPlot);
  const [txForm, setTxForm] = useState(emptyTx);

  const loadPlots = async () => { try { const r = await plotAPI.getAll(); setPlots(r.data); } catch {} };
  const loadTransactions = async () => {
    try {
      const [r, s] = await Promise.all([transactionAPI.getAll(), transactionAPI.getSummary(farmer?.id || 'all')]);
      setTransactions(r.data); setSummary(s.data);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { loadPlots(); loadTransactions(); }, []);

  const openAddPlot = () => { setPlotForm(emptyPlot); setEditingPlot(null); setShowPlotModal(true); };
  const openEditPlot = (p) => { setPlotForm(p); setEditingPlot(p.id); setShowPlotModal(true); };

  const handlePlotChange = (e) => setPlotForm({ ...plotForm, [e.target.name]: e.target.value });

  const handlePlotSubmit = async () => {
    const payload = { ...plotForm, farmerId: farmer?.id, areaAcres: +plotForm.areaAcres, leaseCostPerSeasonRs: +plotForm.leaseCostPerSeasonRs };
    try {
      if (editingPlot) { await plotAPI.update(editingPlot, payload); toast.success('Plot updated'); }
      else { await plotAPI.create(payload); toast.success('Plot added'); }
      setShowPlotModal(false); loadPlots();
    } catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
  };

  const deletePlot = async (id) => {
    if (!window.confirm('Delete plot?')) return;
    try { await plotAPI.delete(id); toast.success('Deleted'); loadPlots(); }
    catch { toast.error('Failed'); }
  };

  const openAddTx = () => { setTxForm(emptyTx); setEditingTx(null); setShowTxModal(true); };
  const openEditTx = (t) => { setTxForm(t); setEditingTx(t.id); setShowTxModal(true); };

  const handleTxChange = (e) => setTxForm({ ...txForm, [e.target.name]: e.target.value });

  const handleTxSubmit = async () => {
    const payload = { ...txForm, farmerId: farmer?.id, amount: +txForm.amount };
    try {
      if (editingTx) { await transactionAPI.update(editingTx, payload); toast.success('Transaction updated'); }
      else { await transactionAPI.create(payload); toast.success('Transaction recorded'); }
      setShowTxModal(false); loadTransactions();
    } catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
  };

  const deleteTx = async (id) => {
    if (!window.confirm('Delete?')) return;
    try { await transactionAPI.delete(id); toast.success('Deleted'); loadTransactions(); }
    catch { toast.error('Failed'); }
  };

  const monthlyData = transactions.reduce((acc, t) => {
    const month = t.transactionDate ? t.transactionDate.substring(0, 7) : 'Unknown';
    if (!acc[month]) acc[month] = { month, Income: 0, Expense: 0 };
    if (t.type === 'INCOME') acc[month].Income += t.amount;
    else acc[month].Expense += t.amount;
    return acc;
  }, {});
  const chartData = Object.values(monthlyData).slice(-6);

  return (
    <div>
      <div className="page-header">
        <h1>👨‍🌾 Farmer Profile & Management</h1>
        <p>Manage your profile, farm plots and financial transactions</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '20px', borderBottom: '2px solid #e8f5e9', paddingBottom: '0' }}>
        {[['profile', '👤 Profile'], ['plots', '🗺️ Farm Plots'], ['transactions', '💰 Transactions']].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} style={{ padding: '10px 20px', border: 'none', background: tab === key ? 'white' : 'transparent', color: tab === key ? '#1b5e20' : '#888', fontWeight: tab === key ? 700 : 400, borderBottom: tab === key ? '2px solid #2e7d32' : '2px solid transparent', cursor: 'pointer', fontSize: '0.95rem', marginBottom: '-2px' }}>
            {label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {tab === 'profile' && farmer && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px' }}>
          <div className="card">
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ fontSize: '4rem', marginBottom: '12px' }}>👨‍🌾</div>
              <h2 style={{ color: '#1b5e20' }}>{farmer.name}</h2>
              <p style={{ color: '#888' }}>{farmer.email}</p>
              <span className="badge badge-success" style={{ marginTop: '8px' }}>{farmer.role}</span>
            </div>
          </div>
          <div className="card">
            <div className="card-title" style={{ marginBottom: '16px' }}>Personal Details</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              {[['📞 Phone', farmer.phone], ['🏘️ Village', farmer.village], ['🏙️ District', farmer.district], ['🗺️ State', farmer.state], ['🌾 Land Area', `${farmer.landAreaAcres} acres`], ['✅ Account', farmer.active ? 'Active' : 'Inactive']].map(([k, v]) => (
                <div key={k} style={{ padding: '12px', background: '#f9f9f9', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.8rem', color: '#888' }}>{k}</div>
                  <div style={{ fontWeight: 600, color: '#333', marginTop: '2px' }}>{v || '-'}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Farm Plots Tab */}
      {tab === 'plots' && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">Farm Plots ({plots.length})</span>
            <button className="btn btn-primary" onClick={openAddPlot}>+ Add Plot</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {plots.length === 0 ? (
              <p style={{ color: '#999', padding: '40px', textAlign: 'center', gridColumn: '1/-1' }}>No plots yet. Add your farm plots!</p>
            ) : plots.map(p => (
              <div key={p.id} className="card" style={{ margin: 0, borderLeft: `4px solid ${p.plotStatus === 'ACTIVE' ? '#2e7d32' : p.plotStatus === 'FALLOW' ? '#f57f17' : '#1565c0'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <h3 style={{ color: '#1b5e20' }}>{p.plotName}</h3>
                  <span className={`badge ${p.plotStatus === 'ACTIVE' ? 'badge-success' : 'badge-warning'}`}>{p.plotStatus}</span>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#666', marginBottom: '10px' }}>📍 {p.location}</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '0.82rem' }}>
                  <div>📐 Area: <strong>{p.areaAcres} acres</strong></div>
                  <div>🧪 Soil: <strong>{p.soilType}</strong></div>
                  <div>💧 Water: <strong>{p.irrigationSource}</strong></div>
                  <div>🏷️ Own: <strong>{p.ownershipType}</strong></div>
                  {p.currentCrop && <div style={{ gridColumn: '1/-1' }}>🌾 Current: <strong>{p.currentCrop}</strong></div>}
                </div>
                <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => openEditPlot(p)}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => deletePlot(p.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Transactions Tab */}
      {tab === 'transactions' && (
        <div>
          <div className="stats-grid" style={{ marginBottom: '20px' }}>
            {[['💰 Total Income', summary.totalIncome, '#e8f5e9', '#2e7d32'], ['💸 Total Expense', summary.totalExpense, '#ffebee', '#c62828'], ['📊 Net Balance', summary.netBalance, summary.netBalance >= 0 ? '#e8f5e9' : '#ffebee', summary.netBalance >= 0 ? '#2e7d32' : '#c62828']].map(([label, val, bg, color]) => (
              <div key={label} className="stat-card" style={{ background: bg }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.85rem', color: '#888' }}>{label}</div>
                  <div style={{ fontSize: '1.6rem', fontWeight: 700, color }}>{val >= 0 ? '' : '-'}₹{Math.abs(val || 0).toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>

          {chartData.length > 0 && (
            <div className="card" style={{ marginBottom: '20px' }}>
              <div className="card-title" style={{ marginBottom: '16px' }}>📈 Monthly Income vs Expense</div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} />
                  <Bar dataKey="Income" fill="#2e7d32" />
                  <Bar dataKey="Expense" fill="#c62828" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="card">
            <div className="card-header">
              <span className="card-title">Transaction History ({transactions.length})</span>
              <button className="btn btn-primary" onClick={openAddTx}>+ Add Transaction</button>
            </div>
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Description</th><th>Party</th><th>Mode</th><th>Amount</th><th>Actions</th></tr></thead>
                <tbody>
                  {transactions.length === 0 ? (
                    <tr><td colSpan={8} style={{ textAlign: 'center', padding: '40px', color: '#999' }}>No transactions yet.</td></tr>
                  ) : transactions.map(t => (
                    <tr key={t.id}>
                      <td>{t.transactionDate || '-'}</td>
                      <td><span className={`badge ${t.type === 'INCOME' ? 'badge-success' : 'badge-danger'}`}>{t.type}</span></td>
                      <td style={{ fontSize: '0.82rem' }}>{t.category?.replace('_', ' ')}</td>
                      <td>{t.description}</td>
                      <td>{t.partyName || '-'}</td>
                      <td style={{ fontSize: '0.82rem' }}>{t.paymentMode}</td>
                      <td style={{ fontWeight: 700, color: t.type === 'INCOME' ? '#2e7d32' : '#c62828' }}>
                        {t.type === 'INCOME' ? '+' : '-'}₹{t.amount?.toLocaleString()}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button className="btn btn-secondary btn-sm" onClick={() => openEditTx(t)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => deleteTx(t.id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Plot Modal */}
      {showPlotModal && (
        <div className="modal-overlay" onClick={() => setShowPlotModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{editingPlot ? 'Edit Plot' : 'Add Farm Plot'}</span>
              <button className="modal-close" onClick={() => setShowPlotModal(false)}>×</button>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Plot Name</label><input className="form-control" name="plotName" value={plotForm.plotName} onChange={handlePlotChange} placeholder="e.g. North Field" /></div>
              <div className="form-group"><label>Location</label><input className="form-control" name="location" value={plotForm.location} onChange={handlePlotChange} placeholder="Village/area" /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Area (Acres)</label><input className="form-control" type="number" step="0.1" name="areaAcres" value={plotForm.areaAcres} onChange={handlePlotChange} /></div>
              <div className="form-group"><label>Soil Type</label><select className="form-control" name="soilType" value={plotForm.soilType} onChange={handlePlotChange}>{soilTypes.map(s => <option key={s}>{s}</option>)}</select></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Irrigation Source</label><select className="form-control" name="irrigationSource" value={plotForm.irrigationSource} onChange={handlePlotChange}>{irrigationSources.map(s => <option key={s}>{s}</option>)}</select></div>
              <div className="form-group"><label>Current Crop</label><input className="form-control" name="currentCrop" value={plotForm.currentCrop} onChange={handlePlotChange} placeholder="e.g. Rice" /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Plot Status</label><select className="form-control" name="plotStatus" value={plotForm.plotStatus} onChange={handlePlotChange}>{plotStatuses.map(s => <option key={s}>{s}</option>)}</select></div>
              <div className="form-group"><label>Ownership</label><select className="form-control" name="ownershipType" value={plotForm.ownershipType} onChange={handlePlotChange}>{ownershipTypes.map(o => <option key={o}>{o}</option>)}</select></div>
            </div>
            <div className="form-group"><label>Lease Cost/Season (₹)</label><input className="form-control" type="number" name="leaseCostPerSeasonRs" value={plotForm.leaseCostPerSeasonRs} onChange={handlePlotChange} /></div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowPlotModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handlePlotSubmit}>{editingPlot ? 'Update' : 'Add Plot'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Transaction Modal */}
      {showTxModal && (
        <div className="modal-overlay" onClick={() => setShowTxModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{editingTx ? 'Edit Transaction' : 'Add Transaction'}</span>
              <button className="modal-close" onClick={() => setShowTxModal(false)}>×</button>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Type</label><select className="form-control" name="type" value={txForm.type} onChange={handleTxChange}>{txTypes.map(t => <option key={t}>{t}</option>)}</select></div>
              <div className="form-group"><label>Category</label><select className="form-control" name="category" value={txForm.category} onChange={handleTxChange}>{(txCategories[txForm.type] || []).map(c => <option key={c}>{c}</option>)}</select></div>
            </div>
            <div className="form-group"><label>Description</label><input className="form-control" name="description" value={txForm.description} onChange={handleTxChange} placeholder="Brief description" /></div>
            <div className="form-row">
              <div className="form-group"><label>Amount (₹)</label><input className="form-control" type="number" name="amount" value={txForm.amount} onChange={handleTxChange} /></div>
              <div className="form-group"><label>Payment Mode</label><select className="form-control" name="paymentMode" value={txForm.paymentMode} onChange={handleTxChange}>{paymentModes.map(m => <option key={m}>{m}</option>)}</select></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Date</label><input className="form-control" type="date" name="transactionDate" value={txForm.transactionDate} onChange={handleTxChange} /></div>
              <div className="form-group"><label>Party Name</label><input className="form-control" name="partyName" value={txForm.partyName} onChange={handleTxChange} placeholder="Buyer/seller/vendor" /></div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowTxModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleTxSubmit}>{editingTx ? 'Update' : 'Add'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FarmerPage;
