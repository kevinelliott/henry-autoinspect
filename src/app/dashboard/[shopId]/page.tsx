'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';

interface InspectionItem {
  id: string;
  category: string;
  title: string;
  description: string;
  severity: string;
  labor_cost: number;
  parts_cost: number;
  total_cost: number;
  customer_decision: string | null;
}

interface Vehicle {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  year: number;
  make: string;
  model: string;
  mileage: number;
}

interface Inspection {
  id: string;
  technician_name: string;
  status: string;
  customer_token: string;
  total_estimate: number;
  approved_total: number;
  customer_signed_name: string;
  customer_signed_at: string;
  created_at: string;
  vehicles: Vehicle;
  inspection_items: InspectionItem[];
}

const CATEGORIES = [
  'brakes', 'tires', 'suspension', 'steering', 'engine', 'transmission',
  'exhaust', 'electrical', 'fluids', 'belts_hoses', 'lights', 'body', 'interior', 'safety', 'other'
];

const SEVERITIES = [
  { value: 'pass', label: '✅ Pass', color: 'bg-green-500/10 text-green-400' },
  { value: 'monitor', label: '👀 Monitor', color: 'bg-blue-500/10 text-blue-400' },
  { value: 'advisory', label: '⚠️ Advisory', color: 'bg-yellow-500/10 text-yellow-400' },
  { value: 'urgent', label: '🔴 Urgent', color: 'bg-orange-500/10 text-orange-400' },
  { value: 'critical', label: '🚨 Critical', color: 'bg-red-500/10 text-red-400' },
];

export default function Dashboard() {
  const { shopId } = useParams();
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [showNew, setShowNew] = useState(false);
  const [activeInspection, setActiveInspection] = useState<string | null>(null);
  const [showAddItem, setShowAddItem] = useState(false);

  // New inspection form
  const [form, setForm] = useState({
    customer_name: '', customer_email: '', customer_phone: '',
    year: '', make: '', model: '', mileage: '', technician_name: '',
  });

  // New item form
  const [itemForm, setItemForm] = useState({
    category: 'brakes', title: '', description: '', severity: 'pass',
    labor_cost: '', parts_cost: '',
  });

  const loadInspections = useCallback(async () => {
    const res = await fetch(`/api/inspections?shop_id=${shopId}`);
    const data = await res.json();
    if (Array.isArray(data)) setInspections(data);
  }, [shopId]);

  useEffect(() => { loadInspections(); }, [loadInspections]);

  const createInspection = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/inspections', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, shop_id: shopId, year: form.year ? parseInt(form.year) : null, mileage: form.mileage ? parseInt(form.mileage) : null }),
    });
    const data = await res.json();
    if (data.id) {
      setShowNew(false);
      setForm({ customer_name: '', customer_email: '', customer_phone: '', year: '', make: '', model: '', mileage: '', technician_name: '' });
      setActiveInspection(data.id);
      loadInspections();
    }
  };

  const addItem = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch(`/api/inspections/${activeInspection}/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...itemForm,
        labor_cost: parseFloat(itemForm.labor_cost) || 0,
        parts_cost: parseFloat(itemForm.parts_cost) || 0,
      }),
    });
    setItemForm({ category: 'brakes', title: '', description: '', severity: 'pass', labor_cost: '', parts_cost: '' });
    setShowAddItem(false);
    loadInspections();
  };

  const sendToCustomer = async (inspectionId: string) => {
    await fetch(`/api/inspections/${inspectionId}/send`, { method: 'POST' });
    loadInspections();
  };

  const activeData = inspections.find(i => i.id === activeInspection);
  const statusColors: Record<string, string> = {
    in_progress: 'bg-blue-500/10 text-blue-400',
    pending_review: 'bg-yellow-500/10 text-yellow-400',
    approved: 'bg-green-500/10 text-green-400',
    declined: 'bg-red-500/10 text-red-400',
    partial: 'bg-orange-500/10 text-orange-400',
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <nav className="border-b border-zinc-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center font-bold text-sm">AI</div>
          <span className="font-bold">AutoInspect</span>
          <span className="text-zinc-500 text-sm">Dashboard</span>
        </div>
        <button onClick={() => setShowNew(true)} className="px-4 py-2 bg-orange-500 hover:bg-orange-600 rounded-lg text-sm font-semibold transition">
          + New Inspection
        </button>
      </nav>

      <div className="flex h-[calc(100vh-65px)]">
        {/* Sidebar - Inspection List */}
        <div className="w-80 border-r border-zinc-800 overflow-y-auto">
          <div className="p-4">
            <h2 className="text-sm font-semibold text-zinc-400 mb-3">INSPECTIONS</h2>
            {inspections.length === 0 && (
              <p className="text-zinc-500 text-sm">No inspections yet. Create your first one!</p>
            )}
            {inspections.map(insp => (
              <button
                key={insp.id}
                onClick={() => setActiveInspection(insp.id)}
                className={`w-full text-left p-3 rounded-xl mb-2 transition ${activeInspection === insp.id ? 'bg-zinc-800' : 'hover:bg-zinc-900'}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-sm">
                    {insp.vehicles?.year} {insp.vehicles?.make} {insp.vehicles?.model}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-xs ${statusColors[insp.status] || ''}`}>
                    {insp.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="text-xs text-zinc-500">{insp.vehicles?.customer_name}</div>
                <div className="text-xs text-zinc-500">
                  {insp.inspection_items?.length || 0} items • ${parseFloat(String(insp.total_estimate)).toFixed(2)}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {!activeInspection && !showNew && (
            <div className="flex items-center justify-center h-full text-zinc-500">
              <div className="text-center">
                <div className="text-6xl mb-4">🔧</div>
                <p className="text-lg">Select an inspection or create a new one</p>
              </div>
            </div>
          )}

          {/* New Inspection Form */}
          {showNew && (
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold mb-6">New Inspection</h2>
              <form onSubmit={createInspection} className="space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-zinc-400 mb-3">CUSTOMER INFO</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <input value={form.customer_name} onChange={e => setForm({...form, customer_name: e.target.value})} placeholder="Customer name *" required className="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-orange-500 focus:outline-none" />
                    <input value={form.customer_phone} onChange={e => setForm({...form, customer_phone: e.target.value})} placeholder="Phone" className="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-orange-500 focus:outline-none" />
                    <input value={form.customer_email} onChange={e => setForm({...form, customer_email: e.target.value})} placeholder="Email" className="col-span-2 bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-orange-500 focus:outline-none" />
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-zinc-400 mb-3">VEHICLE</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <input value={form.year} onChange={e => setForm({...form, year: e.target.value})} placeholder="Year" className="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-orange-500 focus:outline-none" />
                    <input value={form.make} onChange={e => setForm({...form, make: e.target.value})} placeholder="Make *" required className="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-orange-500 focus:outline-none" />
                    <input value={form.model} onChange={e => setForm({...form, model: e.target.value})} placeholder="Model *" required className="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-orange-500 focus:outline-none" />
                    <input value={form.mileage} onChange={e => setForm({...form, mileage: e.target.value})} placeholder="Mileage" className="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-orange-500 focus:outline-none" />
                    <input value={form.technician_name} onChange={e => setForm({...form, technician_name: e.target.value})} placeholder="Technician *" required className="col-span-2 bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-orange-500 focus:outline-none" />
                  </div>
                </div>
                <div className="flex gap-3">
                  <button type="submit" className="px-6 py-2.5 bg-orange-500 hover:bg-orange-600 rounded-lg font-semibold transition">Create Inspection</button>
                  <button type="button" onClick={() => setShowNew(false)} className="px-6 py-2.5 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition">Cancel</button>
                </div>
              </form>
            </div>
          )}

          {/* Active Inspection Detail */}
          {activeData && !showNew && (
            <div className="max-w-4xl">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold">
                    {activeData.vehicles?.year} {activeData.vehicles?.make} {activeData.vehicles?.model}
                  </h2>
                  <p className="text-zinc-400">{activeData.vehicles?.customer_name} • Tech: {activeData.technician_name}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-sm ${statusColors[activeData.status]}`}>
                    {activeData.status.replace('_', ' ')}
                  </span>
                  {activeData.status === 'in_progress' && (
                    <button onClick={() => sendToCustomer(activeData.id)} className="px-4 py-2 bg-orange-500 hover:bg-orange-600 rounded-lg text-sm font-semibold transition">
                      📤 Send to Customer
                    </button>
                  )}
                </div>
              </div>

              {/* Customer Link */}
              {activeData.status !== 'in_progress' && (
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 mb-6">
                  <div className="text-sm text-zinc-400 mb-1">Customer Review Link:</div>
                  <code className="text-orange-400 text-sm break-all">
                    {typeof window !== 'undefined' ? window.location.origin : ''}/review/{activeData.customer_token}
                  </code>
                </div>
              )}

              {/* Signed Info */}
              {activeData.customer_signed_name && (
                <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4 mb-6">
                  <div className="text-green-400 font-semibold mb-1">✅ Customer Signed</div>
                  <div className="text-sm text-zinc-400">
                    Signed by: <strong className="text-white">{activeData.customer_signed_name}</strong> • 
                    {' '}{new Date(activeData.customer_signed_at).toLocaleString()} • 
                    Approved: ${parseFloat(String(activeData.approved_total)).toFixed(2)} of ${parseFloat(String(activeData.total_estimate)).toFixed(2)}
                  </div>
                </div>
              )}

              {/* Totals */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold">{activeData.inspection_items?.length || 0}</div>
                  <div className="text-xs text-zinc-400">Items</div>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold text-orange-400">${parseFloat(String(activeData.total_estimate)).toFixed(2)}</div>
                  <div className="text-xs text-zinc-400">Total Estimate</div>
                </div>
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold text-green-400">${parseFloat(String(activeData.approved_total)).toFixed(2)}</div>
                  <div className="text-xs text-zinc-400">Approved</div>
                </div>
              </div>

              {/* Items */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold">Inspection Items</h3>
                {activeData.status === 'in_progress' && (
                  <button onClick={() => setShowAddItem(true)} className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm transition">
                    + Add Finding
                  </button>
                )}
              </div>

              {showAddItem && (
                <form onSubmit={addItem} className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 mb-4">
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <select value={itemForm.category} onChange={e => setItemForm({...itemForm, category: e.target.value})} className="bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-orange-500 focus:outline-none">
                      {CATEGORIES.map(c => <option key={c} value={c}>{c.replace('_', ' & ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
                    </select>
                    <select value={itemForm.severity} onChange={e => setItemForm({...itemForm, severity: e.target.value})} className="bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-orange-500 focus:outline-none">
                      {SEVERITIES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                    <input value={itemForm.title} onChange={e => setItemForm({...itemForm, title: e.target.value})} placeholder="Finding title *" required className="col-span-2 bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-orange-500 focus:outline-none" />
                    <textarea value={itemForm.description} onChange={e => setItemForm({...itemForm, description: e.target.value})} placeholder="Description / recommendation" className="col-span-2 bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-orange-500 focus:outline-none" rows={2} />
                    <input value={itemForm.labor_cost} onChange={e => setItemForm({...itemForm, labor_cost: e.target.value})} placeholder="Labor cost ($)" type="number" step="0.01" className="bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-orange-500 focus:outline-none" />
                    <input value={itemForm.parts_cost} onChange={e => setItemForm({...itemForm, parts_cost: e.target.value})} placeholder="Parts cost ($)" type="number" step="0.01" className="bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-orange-500 focus:outline-none" />
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" className="px-4 py-2 bg-orange-500 hover:bg-orange-600 rounded-lg text-sm font-semibold transition">Add Finding</button>
                    <button type="button" onClick={() => setShowAddItem(false)} className="px-4 py-2 bg-zinc-700 rounded-lg text-sm transition">Cancel</button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {activeData.inspection_items?.map(item => {
                  const sev = SEVERITIES.find(s => s.value === item.severity);
                  return (
                    <div key={item.id} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs ${sev?.color}`}>{sev?.label}</span>
                          <span className="text-xs text-zinc-500 uppercase">{item.category.replace('_', ' ')}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          {item.total_cost > 0 && <span className="text-sm font-semibold">${parseFloat(String(item.total_cost)).toFixed(2)}</span>}
                          {item.customer_decision && (
                            <span className={`px-2 py-0.5 rounded-full text-xs ${
                              item.customer_decision === 'approved' ? 'bg-green-500/10 text-green-400' :
                              item.customer_decision === 'declined' ? 'bg-red-500/10 text-red-400' :
                              'bg-yellow-500/10 text-yellow-400'
                            }`}>
                              {item.customer_decision}
                            </span>
                          )}
                        </div>
                      </div>
                      <h4 className="font-medium">{item.title}</h4>
                      {item.description && <p className="text-sm text-zinc-400 mt-1">{item.description}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
