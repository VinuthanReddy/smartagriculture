import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { inventoryAPI } from '../services/api';
import { useAuth } from '../services/AuthContext';

const categories = ['SEED', 'FERTILIZER', 'PESTICIDE', 'EQUIPMENT', 'TOOL', 'OTHER'];
const units = ['KG', 'LITRE', 'BAG', 'PIECE', 'TON'];

const catIcon = { SEED: '🌱', FERTILIZER: '🧪', PESTICIDE: '🧴', EQUIPMENT: '🚜', TOOL: '🔧', OTHER: '📦' };
const catColor = { SEED: '#e8f5e9', FERTILIZER: '#fff8e1', PESTICIDE: '#fce4ec', EQUIPMENT: '#e3f2fd', TOOL: '#f3e5f5', OTHER: '#f5f5f5' };

const emptyItem = { itemName: '', category: 'SEED', brand: '', quantity: '', unit: 'KG', purchasePricePerUnit: '', lowStockThreshold: '', purchaseDate: '', expiryDate: '', supplier: '', invoiceNumber: '', storageLocation: '' };

const InventoryPage = () => {
  const { farmer } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showUsageModal, setShowUsageModal] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyItem);
  const [usage, setUsage] = useState({ usedFor: '', quantityUsed: '', notes: '' });
  const [catFilter, setCatFilter] = useState('ALL');

  const load = async () => {
    try {
      const res = catFilter === 'ALL' ? await inventoryAPI.getAll() : await inventoryAPI.getByCategory(catFilter);
      setItems(res.data);
    } catch { toast.error('Failed to load inventory'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [catFilter]);

  const openAdd = () => { setForm(emptyItem); setEditing(null); setShowModal(true); };
  const openEdit = (item) => { setForm(item); setEditing(item.id); setShowModal(true); };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    const payload = { ...form, farmerId: farmer?.id, quantity: +form.quantity, purchasePricePerUnit: +form.purchasePricePerUnit, lowStockThreshold: +form.lowStockThreshold };
    try {
      if (editing) { await inventoryAPI.update(editing, payload); toast.success('Item updated'); }
      else { await inventoryAPI.create(payload); toast.success('Item added to inventory'); }
      setShowModal(false); load();
    } catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
  };

  const handleUsage = async () => {
    try {
      await inventoryAPI.recordUsage(showUsageModal, { ...usage, quantityUsed: +usage.quantityUsed });
      toast.success('Usage recorded');
      setShowUsageModal(null); setUsage({ usedFor: '', quantityUsed: '', notes: '' }); load();
    } catch (e) { toast.error(e.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    try { await inventoryAPI.delete(id); toast.success('Deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  const statusBadge = (s) => {
    const map = { AVAILABLE: 'badge-success', LOW_STOCK: 'badge-warning', OUT_OF_STOCK: 'badge-danger', EXPIRED: 'badge-secondary' };
    return <span className={`badge ${map[s] || 'badge-info'}`}>{s?.replace('_', ' ')}</span>;
  };

  const stockPercent = (item) => {
    if (!item.quantity) return 0;
    return Math.max(0, Math.min(100, (item.remainingQuantity / item.quantity) * 100));
  };

  return (
    <div>
      <div className="page-header">
        <h1>📦 Inventory Management</h1>
        <p>Track seeds, fertilizers, pesticides and equipment with purchase & usage history</p>
      </div>

      <div className="card">
        <div className="card-header">
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {['ALL', ...categories].map(c => (
              <button key={c} className={`btn btn-sm ${catFilter === c ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setCatFilter(c)}>
                {catIcon[c] || ''} {c}
              </button>
            ))}
          </div>
          <button className="btn btn-primary" onClick={openAdd}>+ Add Item</button>
        </div>

        {loading ? <p>Loading...</p> : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
            {items.length === 0 ? (
              <p style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px', color: '#999' }}>No inventory items. Click "Add Item" to start.</p>
            ) : items.map(item => {
              const pct = stockPercent(item);
              return (
                <div key={item.id} className="card" style={{ margin: 0, borderLeft: `4px solid ${item.status === 'AVAILABLE' ? '#2e7d32' : item.status === 'LOW_STOCK' ? '#f57f17' : '#c62828'}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <div style={{ fontSize: '1.8rem', background: catColor[item.category], borderRadius: '8px', padding: '6px', width: '44px', textAlign: 'center' }}>{catIcon[item.category]}</div>
                      <div>
                        <h3 style={{ color: '#1b5e20', fontSize: '1rem' }}>{item.itemName}</h3>
                        <p style={{ fontSize: '0.8rem', color: '#888' }}>{item.brand} • {item.category}</p>
                      </div>
                    </div>
                    {statusBadge(item.status)}
                  </div>

                  {/* Stock bar */}
                  <div style={{ marginBottom: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
                      <span>Stock: <strong>{item.remainingQuantity} / {item.quantity} {item.unit}</strong></span>
                      <span>{pct.toFixed(0)}%</span>
                    </div>
                    <div style={{ height: '6px', background: '#eee', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: pct > 50 ? '#2e7d32' : pct > 20 ? '#f57f17' : '#c62828', borderRadius: '3px' }} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '0.82rem', marginBottom: '10px' }}>
                    <div>💰 Buy Price: <strong>₹{item.purchasePricePerUnit}/{item.unit}</strong></div>
                    <div>💵 Total Cost: <strong>₹{item.totalPurchaseCost?.toFixed(0)}</strong></div>
                    <div>📍 Store: <strong>{item.storageLocation || '-'}</strong></div>
                    <div>🏪 Supplier: <strong>{item.supplier || '-'}</strong></div>
                  </div>

                  {item.usageHistory?.length > 0 && (
                    <div style={{ fontSize: '0.8rem', color: '#888', marginBottom: '8px' }}>
                      🔄 {item.usageHistory.length} usage record{item.usageHistory.length > 1 ? 's' : ''} • Last used for: {item.usageHistory[item.usageHistory.length - 1].usedFor}
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <button className="btn btn-primary btn-sm" onClick={() => setShowUsageModal(item.id)}>Record Usage</button>
                    <button className="btn btn-secondary btn-sm" onClick={() => openEdit(item)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(item.id)}>Delete</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{editing ? 'Edit Item' : 'Add Inventory Item'}</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Item Name</label><input className="form-control" name="itemName" value={form.itemName} onChange={handleChange} placeholder="e.g. Urea Fertilizer" /></div>
              <div className="form-group"><label>Category</label><select className="form-control" name="category" value={form.category} onChange={handleChange}>{categories.map(c => <option key={c}>{c}</option>)}</select></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Brand</label><input className="form-control" name="brand" value={form.brand} onChange={handleChange} placeholder="Brand name" /></div>
              <div className="form-group"><label>Unit</label><select className="form-control" name="unit" value={form.unit} onChange={handleChange}>{units.map(u => <option key={u}>{u}</option>)}</select></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Quantity</label><input className="form-control" type="number" name="quantity" value={form.quantity} onChange={handleChange} /></div>
              <div className="form-group"><label>Purchase Price (₹/unit)</label><input className="form-control" type="number" step="0.01" name="purchasePricePerUnit" value={form.purchasePricePerUnit} onChange={handleChange} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Low Stock Threshold</label><input className="form-control" type="number" name="lowStockThreshold" value={form.lowStockThreshold} onChange={handleChange} placeholder="Alert when below this" /></div>
              <div className="form-group"><label>Storage Location</label><input className="form-control" name="storageLocation" value={form.storageLocation} onChange={handleChange} placeholder="Warehouse/shed" /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Supplier</label><input className="form-control" name="supplier" value={form.supplier} onChange={handleChange} /></div>
              <div className="form-group"><label>Invoice Number</label><input className="form-control" name="invoiceNumber" value={form.invoiceNumber} onChange={handleChange} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label>Purchase Date</label><input className="form-control" type="date" name="purchaseDate" value={form.purchaseDate} onChange={handleChange} /></div>
              <div className="form-group"><label>Expiry Date</label><input className="form-control" type="date" name="expiryDate" value={form.expiryDate} onChange={handleChange} /></div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit}>{editing ? 'Update' : 'Add Item'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Usage Modal */}
      {showUsageModal && (
        <div className="modal-overlay" onClick={() => setShowUsageModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">📋 Record Item Usage</span>
              <button className="modal-close" onClick={() => setShowUsageModal(null)}>×</button>
            </div>
            <div className="form-group"><label>Used For (Crop/Purpose)</label><input className="form-control" value={usage.usedFor} onChange={e => setUsage({ ...usage, usedFor: e.target.value })} placeholder="e.g. Rice Field Block A, Pest control" /></div>
            <div className="form-group"><label>Quantity Used</label><input className="form-control" type="number" step="0.01" value={usage.quantityUsed} onChange={e => setUsage({ ...usage, quantityUsed: e.target.value })} placeholder="Amount consumed" /></div>
            <div className="form-group"><label>Notes</label><textarea className="form-control" rows={2} value={usage.notes} onChange={e => setUsage({ ...usage, notes: e.target.value })} placeholder="Any observations..." /></div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowUsageModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleUsage}>Record Usage</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryPage;
