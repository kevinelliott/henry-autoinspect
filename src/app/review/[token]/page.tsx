'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';

interface Photo {
  id: string;
  photo_url: string;
  caption: string;
}

interface Item {
  id: string;
  category: string;
  title: string;
  description: string;
  severity: string;
  labor_cost: number;
  parts_cost: number;
  total_cost: number;
  customer_decision: string | null;
  inspection_photos: Photo[];
}

interface Vehicle {
  customer_name: string;
  year: number;
  make: string;
  model: string;
  mileage: number;
}

interface Shop {
  name: string;
  phone: string;
  address: string;
}

interface Inspection {
  id: string;
  technician_name: string;
  status: string;
  total_estimate: number;
  approved_total: number;
  customer_signed_name: string;
  customer_signed_at: string;
  notes: string;
  created_at: string;
  vehicles: Vehicle;
  shops: Shop;
}

const severityConfig: Record<string, { label: string; color: string; bg: string; icon: string }> = {
  pass: { label: 'Pass', color: 'text-green-400', bg: 'bg-green-500/10 border-green-500/20', icon: '✅' },
  monitor: { label: 'Monitor', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20', icon: '👀' },
  advisory: { label: 'Advisory', color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20', icon: '⚠️' },
  urgent: { label: 'Urgent', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/20', icon: '🔴' },
  critical: { label: 'Critical', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20', icon: '🚨' },
};

export default function ReviewPage() {
  const { token } = useParams();
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [signedName, setSignedName] = useState('');
  const [signing, setSigning] = useState(false);
  const [error, setError] = useState('');
  const [signed, setSigned] = useState(false);

  const loadData = useCallback(async () => {
    const { data: insp } = await supabase
      .from('inspections')
      .select('*, vehicles(*), shops(*)')
      .eq('customer_token', token)
      .single();

    if (insp) {
      setInspection(insp);
      if (insp.customer_signed_name) setSigned(true);

      const { data: itemData } = await supabase
        .from('inspection_items')
        .select('*, inspection_photos(*)')
        .eq('inspection_id', insp.id)
        .order('sort_order');

      if (itemData) setItems(itemData);
    }
    setLoading(false);
  }, [token]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleDecision = async (itemId: string, decision: string) => {
    await fetch(`/api/items/${itemId}/decide`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision }),
    });
    setItems(prev => prev.map(i => i.id === itemId ? { ...i, customer_decision: decision } : i));
  };

  const handleSign = async () => {
    if (!signedName.trim()) { setError('Please type your full name to authorize.'); return; }
    setSigning(true);
    setError('');

    const res = await fetch(`/api/inspections/${inspection?.id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ signed_name: signedName }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error);
      setSigning(false);
      return;
    }

    setSigned(true);
    setSigning(false);
  };

  if (loading) return (
    <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-zinc-400">Loading your inspection report...</p>
      </div>
    </div>
  );

  if (!inspection) return (
    <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h1 className="text-2xl font-bold mb-2">Inspection not found</h1>
        <p className="text-zinc-400">This link may have expired or is invalid.</p>
      </div>
    </div>
  );

  const passItems = items.filter(i => i.severity === 'pass');
  const actionItems = items.filter(i => i.severity !== 'pass');
  const undecidedCount = actionItems.filter(i => !i.customer_decision).length;
  const approvedCost = actionItems.filter(i => i.customer_decision === 'approved').reduce((s, i) => s + parseFloat(String(i.total_cost)), 0);
  const totalActionCost = actionItems.reduce((s, i) => s + parseFloat(String(i.total_cost)), 0);

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Header */}
      <div className="bg-zinc-900 border-b border-zinc-800">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center font-bold">AI</div>
            <div>
              <h1 className="font-bold text-lg">{inspection.shops?.name || 'Auto Shop'}</h1>
              {inspection.shops?.phone && <p className="text-sm text-zinc-400">{inspection.shops.phone}</p>}
            </div>
          </div>
          <div className="bg-zinc-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-bold text-lg">
                {inspection.vehicles?.year} {inspection.vehicles?.make} {inspection.vehicles?.model}
              </h2>
              {inspection.vehicles?.mileage && (
                <span className="text-sm text-zinc-400">{inspection.vehicles.mileage.toLocaleString()} mi</span>
              )}
            </div>
            <p className="text-sm text-zinc-400">
              Inspected by {inspection.technician_name} • {new Date(inspection.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6">
        {/* Already signed */}
        {signed && (
          <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-6 mb-8 text-center">
            <div className="text-4xl mb-3">✅</div>
            <h2 className="text-xl font-bold text-green-400 mb-2">Authorization Complete</h2>
            <p className="text-zinc-400">
              Signed by <strong className="text-white">{inspection.customer_signed_name || signedName}</strong>
              {inspection.customer_signed_at && ` on ${new Date(inspection.customer_signed_at).toLocaleString()}`}
            </p>
            <p className="text-sm text-zinc-500 mt-2">
              Approved repairs: ${approvedCost.toFixed(2)} of ${totalActionCost.toFixed(2)}
            </p>
          </div>
        )}

        {/* Summary bar */}
        {!signed && actionItems.length > 0 && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 mb-6 sticky top-0 z-10">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm text-zinc-400">
                  {undecidedCount > 0 ? `${undecidedCount} item${undecidedCount > 1 ? 's' : ''} need your decision` : '✅ All items reviewed'}
                </span>
              </div>
              <div className="text-right">
                <div className="text-sm">
                  <span className="text-green-400 font-semibold">${approvedCost.toFixed(2)}</span>
                  <span className="text-zinc-500"> / ${totalActionCost.toFixed(2)}</span>
                </div>
              </div>
            </div>
            {actionItems.length > 0 && (
              <div className="mt-2 h-2 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-orange-500 transition-all duration-500"
                  style={{ width: `${((actionItems.length - undecidedCount) / actionItems.length) * 100}%` }}
                />
              </div>
            )}
          </div>
        )}

        {/* Needs Attention Section */}
        {actionItems.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <span className="text-orange-500">⚡</span> Needs Attention ({actionItems.length})
            </h3>
            <div className="space-y-4">
              {actionItems.map(item => {
                const sev = severityConfig[item.severity];
                return (
                  <div key={item.id} className={`border rounded-2xl p-5 ${sev.bg}`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span>{sev.icon}</span>
                        <span className={`text-sm font-semibold ${sev.color}`}>{sev.label}</span>
                        <span className="text-xs text-zinc-500 uppercase">• {item.category.replace('_', ' ')}</span>
                      </div>
                      {item.total_cost > 0 && (
                        <span className="font-bold">${parseFloat(String(item.total_cost)).toFixed(2)}</span>
                      )}
                    </div>

                    <h4 className="font-semibold text-lg mb-1">{item.title}</h4>
                    {item.description && <p className="text-sm text-zinc-300 mb-4">{item.description}</p>}

                    {item.total_cost > 0 && (
                      <div className="flex gap-4 text-xs text-zinc-400 mb-4">
                        {item.labor_cost > 0 && <span>Labor: ${parseFloat(String(item.labor_cost)).toFixed(2)}</span>}
                        {item.parts_cost > 0 && <span>Parts: ${parseFloat(String(item.parts_cost)).toFixed(2)}</span>}
                      </div>
                    )}

                    {/* Photos */}
                    {item.inspection_photos?.length > 0 && (
                      <div className="flex gap-2 mb-4 overflow-x-auto">
                        {item.inspection_photos.map(photo => (
                          <img key={photo.id} src={photo.photo_url} alt={photo.caption || ''} className="w-32 h-24 object-cover rounded-lg" />
                        ))}
                      </div>
                    )}

                    {/* Decision Buttons */}
                    {!signed && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleDecision(item.id, 'approved')}
                          className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition ${
                            item.customer_decision === 'approved'
                              ? 'bg-green-500 text-white'
                              : 'bg-zinc-800 hover:bg-green-500/20 text-zinc-300'
                          }`}
                        >
                          ✅ Approve Repair
                        </button>
                        <button
                          onClick={() => handleDecision(item.id, 'deferred')}
                          className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition ${
                            item.customer_decision === 'deferred'
                              ? 'bg-yellow-500 text-white'
                              : 'bg-zinc-800 hover:bg-yellow-500/20 text-zinc-300'
                          }`}
                        >
                          ⏳ Defer
                        </button>
                        <button
                          onClick={() => handleDecision(item.id, 'declined')}
                          className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition ${
                            item.customer_decision === 'declined'
                              ? 'bg-red-500 text-white'
                              : 'bg-zinc-800 hover:bg-red-500/20 text-zinc-300'
                          }`}
                        >
                          ❌ Decline
                        </button>
                      </div>
                    )}

                    {signed && item.customer_decision && (
                      <div className={`inline-flex px-3 py-1 rounded-full text-sm font-semibold ${
                        item.customer_decision === 'approved' ? 'bg-green-500/20 text-green-400' :
                        item.customer_decision === 'deferred' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {item.customer_decision === 'approved' ? '✅ Approved' :
                         item.customer_decision === 'deferred' ? '⏳ Deferred' : '❌ Declined'}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Passed Items */}
        {passItems.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <span className="text-green-500">✅</span> Passed Inspection ({passItems.length})
            </h3>
            <div className="bg-green-500/5 border border-green-500/10 rounded-2xl divide-y divide-green-500/10">
              {passItems.map(item => (
                <div key={item.id} className="p-4 flex items-center gap-3">
                  <span className="text-green-400">✓</span>
                  <span className="text-sm text-zinc-300">{item.title}</span>
                  <span className="text-xs text-zinc-500 uppercase ml-auto">{item.category.replace('_', ' ')}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sign Off */}
        {!signed && actionItems.length > 0 && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
            <h3 className="text-lg font-bold mb-2">Authorize Repairs</h3>
            <p className="text-sm text-zinc-400 mb-4">
              By typing your name below, you authorize the approved repairs totaling{' '}
              <strong className="text-orange-400">${approvedCost.toFixed(2)}</strong> and acknowledge
              the declined/deferred items. This creates a legally binding record.
            </p>

            {undecidedCount > 0 && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-4">
                <p className="text-red-400 text-sm font-semibold">
                  ⚠️ You must approve, decline, or defer all {undecidedCount} remaining item{undecidedCount > 1 ? 's' : ''} before signing.
                </p>
              </div>
            )}

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-4">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            <div className="flex gap-3">
              <input
                type="text"
                value={signedName}
                onChange={e => setSignedName(e.target.value)}
                placeholder="Type your full legal name"
                className="flex-1 px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none"
                disabled={undecidedCount > 0}
              />
              <button
                onClick={handleSign}
                disabled={signing || undecidedCount > 0}
                className="px-6 py-3 bg-orange-500 hover:bg-orange-600 rounded-xl font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {signing ? 'Signing...' : '✍️ Sign & Authorize'}
              </button>
            </div>
            <p className="text-xs text-zinc-500 mt-3">
              Your IP address and timestamp will be recorded for authorization purposes.
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="text-center text-zinc-600 text-xs mt-12 pb-8">
          Powered by AutoInspect • Digital Vehicle Inspections
        </div>
      </div>
    </div>
  );
}
