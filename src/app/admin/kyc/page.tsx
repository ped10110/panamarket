'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ChevronLeft, Shield, CheckCircle, XCircle, Clock,
  User, Phone, CreditCard, AlertCircle, RefreshCw
} from 'lucide-react';
import { supabase, DbKycSubmission } from '@/lib/supabase';
import { cn } from '@/lib/utils';

type Filter = 'pending' | 'approved' | 'rejected' | 'all';

interface KycWithProfile extends DbKycSubmission {
  profiles: { name: string; country: string; country_flag: string; email?: string } | null;
}

function StatusBadge({ status }: { status: string }) {
  const config = {
    pending: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    approved: 'bg-green-500/10 text-green-400 border-green-500/20',
    rejected: 'bg-red-500/10 text-red-400 border-red-500/20',
  }[status] ?? 'bg-gray-700 text-gray-400 border-gray-600';

  return (
    <span className={cn('text-xs px-2 py-0.5 rounded-full border font-medium capitalize', config)}>
      {status}
    </span>
  );
}

export default function AdminKycPage() {
  const [submissions, setSubmissions] = useState<KycWithProfile[]>([]);
  const [filter, setFilter] = useState<Filter>('pending');
  const [loading, setLoading] = useState(true);
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [rejectNote, setRejectNote] = useState('');

  async function fetchSubmissions() {
    setLoading(true);
    const { data } = await supabase
      .from('kyc_submissions')
      .select('*, profiles(name, country, country_flag)')
      .order('submitted_at', { ascending: false });
    setSubmissions((data as KycWithProfile[]) ?? []);
    setLoading(false);
  }

  useEffect(() => { fetchSubmissions(); }, []);

  async function handleApprove(sub: KycWithProfile) {
    await supabase.from('kyc_submissions').update({
      status: 'approved',
      reviewed_at: new Date().toISOString(),
    }).eq('id', sub.id);

    await supabase.from('profiles').update({
      kyc_tier: sub.tier_requested,
      kyc_status: 'approved',
    }).eq('id', sub.user_id);

    fetchSubmissions();
  }

  async function handleReject(sub: KycWithProfile) {
    if (!rejectNote.trim()) return;

    await supabase.from('kyc_submissions').update({
      status: 'rejected',
      reviewer_note: rejectNote,
      reviewed_at: new Date().toISOString(),
    }).eq('id', sub.id);

    await supabase.from('profiles').update({
      kyc_status: 'rejected',
    }).eq('id', sub.user_id);

    setRejecting(null);
    setRejectNote('');
    fetchSubmissions();
  }

  const filtered = submissions.filter(s => filter === 'all' || s.status === filter);
  const pendingCount = submissions.filter(s => s.status === 'pending').length;

  const tabs: { value: Filter; label: string }[] = [
    { value: 'pending', label: `Pending (${pendingCount})` },
    { value: 'approved', label: `Approved (${submissions.filter(s => s.status === 'approved').length})` },
    { value: 'rejected', label: `Rejected (${submissions.filter(s => s.status === 'rejected').length})` },
    { value: 'all', label: `All (${submissions.length})` },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href="/admin" className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors">
            <ChevronLeft size={16} className="text-gray-400" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <Shield size={18} className="text-[#f5a623]" /> KYC Review
            </h1>
            <p className="text-sm text-gray-400">Verify user identities to unlock trading</p>
          </div>
        </div>
        <button onClick={fetchSubmissions} className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors">
          <RefreshCw size={15} className={cn('text-gray-400', loading && 'animate-spin')} />
        </button>
      </div>

      {/* Alert */}
      {pendingCount > 0 && (
        <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-xl p-3 mb-6 flex items-center gap-2">
          <AlertCircle size={15} className="text-yellow-400 shrink-0" />
          <p className="text-sm text-yellow-400">
            <span className="font-bold">{pendingCount}</span> KYC submission{pendingCount > 1 ? 's' : ''} awaiting review
          </p>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-gray-900 p-1 rounded-lg w-fit border border-gray-800">
        {tabs.map(tab => (
          <button key={tab.value} onClick={() => setFilter(tab.value)}
            className={cn(
              'px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
              filter === tab.value ? 'bg-[#00d4aa] text-black' : 'text-gray-400 hover:text-white'
            )}>
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-500 text-sm">Loading submissions...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <CheckCircle size={40} className="text-[#00d4aa] mx-auto mb-3 opacity-40" />
          <p className="text-gray-400 text-sm">No {filter === 'all' ? '' : filter} submissions</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(sub => (
            <div key={sub.id} className={cn(
              'bg-gray-900 border rounded-xl p-5',
              sub.status === 'pending' ? 'border-yellow-500/20' : 'border-gray-800'
            )}>
              {/* User info */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00d4aa] to-[#f5a623] flex items-center justify-center text-black font-bold text-sm">
                    {sub.profiles?.name?.charAt(0) ?? '?'}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">
                      {sub.profiles?.name ?? 'Unknown'}{' '}
                      <span className="text-base">{sub.profiles?.country_flag}</span>
                    </p>
                    <p className="text-xs text-gray-400">{sub.profiles?.country}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn(
                    'text-xs px-2 py-0.5 rounded-full border font-bold',
                    sub.tier_requested === 1
                      ? 'bg-[#00d4aa]/10 text-[#00d4aa] border-[#00d4aa]/20'
                      : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                  )}>
                    Tier {sub.tier_requested}
                  </span>
                  <StatusBadge status={sub.status} />
                </div>
              </div>

              {/* Submitted details */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
                <div className="bg-gray-800/60 rounded-lg p-2.5">
                  <p className="text-xs text-gray-500 flex items-center gap-1 mb-1"><User size={10} /> Full Name</p>
                  <p className="text-sm text-white font-medium">{sub.full_name}</p>
                </div>
                <div className="bg-gray-800/60 rounded-lg p-2.5">
                  <p className="text-xs text-gray-500 flex items-center gap-1 mb-1"><Phone size={10} /> Phone</p>
                  <p className="text-sm text-white font-medium">{sub.phone}</p>
                </div>
                <div className="bg-gray-800/60 rounded-lg p-2.5">
                  <p className="text-xs text-gray-500 flex items-center gap-1 mb-1"><CreditCard size={10} /> ID Type</p>
                  <p className="text-sm text-white font-medium capitalize">{sub.id_type.replace(/_/g, ' ')}</p>
                </div>
                <div className="bg-gray-800/60 rounded-lg p-2.5 sm:col-span-2">
                  <p className="text-xs text-gray-500 mb-1">ID Number</p>
                  <p className="text-sm text-white font-mono font-medium">{sub.id_number}</p>
                </div>
                <div className="bg-gray-800/60 rounded-lg p-2.5">
                  <p className="text-xs text-gray-500 flex items-center gap-1 mb-1"><Clock size={10} /> Submitted</p>
                  <p className="text-sm text-white font-medium">{new Date(sub.submitted_at).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Rejection note if rejected */}
              {sub.status === 'rejected' && sub.reviewer_note && (
                <div className="bg-red-500/5 border border-red-500/20 rounded-lg p-3 mb-4">
                  <p className="text-xs font-semibold text-red-400 mb-1">Rejection reason:</p>
                  <p className="text-xs text-gray-400">{sub.reviewer_note}</p>
                </div>
              )}

              {/* Actions — only for pending */}
              {sub.status === 'pending' && (
                rejecting === sub.id ? (
                  <div className="space-y-2">
                    <textarea
                      value={rejectNote}
                      onChange={e => setRejectNote(e.target.value)}
                      placeholder="Reason for rejection (sent to user)..."
                      rows={2}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-red-500/50 resize-none"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleReject(sub)}
                        disabled={!rejectNote.trim()}
                        className="flex-1 py-2 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg text-sm font-medium hover:bg-red-500/20 transition-colors disabled:opacity-40"
                      >
                        Confirm Rejection
                      </button>
                      <button onClick={() => { setRejecting(null); setRejectNote(''); }}
                        className="px-4 py-2 bg-gray-800 text-gray-400 rounded-lg text-sm hover:bg-gray-700 transition-colors">
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApprove(sub)}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-green-500/10 border border-green-500/20 text-green-400 rounded-lg text-sm font-medium hover:bg-green-500/20 transition-colors"
                    >
                      <CheckCircle size={14} /> Approve Tier {sub.tier_requested}
                    </button>
                    <button
                      onClick={() => { setRejecting(sub.id); setRejectNote(''); }}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-sm font-medium hover:bg-red-500/20 transition-colors"
                    >
                      <XCircle size={14} /> Reject
                    </button>
                  </div>
                )
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
