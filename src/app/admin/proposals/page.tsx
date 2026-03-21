'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Clock, CheckCircle, XCircle, ChevronLeft, Globe2, MapPin,
  DollarSign, Calendar, Shield, Users, Star, AlertCircle, Eye
} from 'lucide-react';
import { mockProposals, resolutionSourceLabels, categoryLabels } from '@/lib/data';
import { MarketProposal } from '@/lib/types';
import { cn } from '@/lib/utils';

type Filter = 'all' | 'pending' | 'approved' | 'rejected';

function ProposalCard({
  proposal,
  onApprove,
  onReject,
}: {
  proposal: MarketProposal;
  onApprove: (id: string) => void;
  onReject: (id: string, note: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [rejectNote, setRejectNote] = useState('');

  const statusBadge = {
    pending: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    approved: 'bg-green-500/10 text-green-400 border-green-500/20',
    rejected: 'bg-red-500/10 text-red-400 border-red-500/20',
    live: 'bg-[#00d4aa]/10 text-[#00d4aa] border-[#00d4aa]/20',
  }[proposal.status];

  const creatorIcon = {
    platform: <Shield size={12} className="text-[#00d4aa]" />,
    verified_creator: <Star size={12} className="text-yellow-400" />,
    community: <Users size={12} className="text-purple-400" />,
  }[proposal.creatorRole];

  return (
    <div className={cn(
      'bg-gray-900 border rounded-xl overflow-hidden transition-colors',
      proposal.status === 'pending' ? 'border-yellow-500/20' : 'border-gray-800'
    )}>
      {/* Card Header */}
      <div className="p-4">
        <div className="flex items-start gap-3">
          <span className="text-2xl mt-0.5">{proposal.countryFlag}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className="text-sm font-semibold text-white leading-snug">{proposal.title}</h3>
              <span className={cn('shrink-0 text-xs px-2 py-0.5 rounded-full border font-medium capitalize', statusBadge)}>
                {proposal.status}
              </span>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed line-clamp-2">{proposal.description}</p>
          </div>
        </div>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-3 mt-3 pt-3 border-t border-gray-800">
          <div className="flex items-center gap-1 text-xs text-gray-400">
            {proposal.scope === 'local'
              ? <MapPin size={11} className="text-[#00d4aa]" />
              : <Globe2 size={11} className="text-blue-400" />}
            <span>{proposal.scope === 'local' ? 'Africa' : 'International'} · {proposal.country}</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-400">
            {creatorIcon}
            <span>{proposal.creatorName}</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <DollarSign size={11} className="text-green-400" />
            <span>${proposal.initialLiquidity} liquidity · {proposal.creatorFee}% fee</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <Calendar size={11} />
            <span>Ends {proposal.endDate}</span>
          </div>
          <div className="ml-auto flex items-center gap-1 text-xs text-gray-500">
            <Clock size={11} />
            <span>Submitted {new Date(proposal.submittedAt).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Category + Resolution */}
        <div className="flex flex-wrap gap-2 mt-3">
          <span className="text-xs bg-gray-800 text-gray-300 px-2 py-0.5 rounded">
            {categoryLabels[proposal.category]}
          </span>
          <span className="text-xs bg-gray-800 text-gray-300 px-2 py-0.5 rounded">
            📌 {resolutionSourceLabels[proposal.resolutionSource]}
          </span>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mt-2">
          {proposal.tags.map(tag => (
            <span key={tag} className="text-xs text-gray-500 bg-gray-800/50 px-1.5 py-0.5 rounded">
              #{tag}
            </span>
          ))}
        </div>

        {/* Rejection note */}
        {proposal.status === 'rejected' && proposal.reviewNote && (
          <div className="mt-3 bg-red-500/5 border border-red-500/20 rounded-lg p-3">
            <p className="text-xs font-semibold text-red-400 mb-1 flex items-center gap-1">
              <XCircle size={11} /> Rejection Reason
            </p>
            <p className="text-xs text-gray-400">{proposal.reviewNote}</p>
          </div>
        )}

        {/* Toggle details */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-3 text-xs text-[#00d4aa] hover:underline flex items-center gap-1"
        >
          <Eye size={11} />
          {expanded ? 'Hide' : 'View'} resolution details
        </button>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className="px-4 pb-4">
          <div className="bg-gray-800/60 rounded-lg p-3">
            <p className="text-xs font-semibold text-gray-300 mb-1">Resolution Criteria</p>
            <p className="text-xs text-gray-400 leading-relaxed">{proposal.resolutionDetails}</p>
          </div>
        </div>
      )}

      {/* Action buttons — only for pending */}
      {proposal.status === 'pending' && (
        <div className="px-4 pb-4">
          {!rejecting ? (
            <div className="flex gap-2">
              <button
                onClick={() => onApprove(proposal.id)}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-green-500/10 border border-green-500/20 text-green-400 rounded-lg text-sm font-medium hover:bg-green-500/20 transition-colors"
              >
                <CheckCircle size={14} /> Approve
              </button>
              <button
                onClick={() => setRejecting(true)}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-sm font-medium hover:bg-red-500/20 transition-colors"
              >
                <XCircle size={14} /> Reject
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <textarea
                value={rejectNote}
                onChange={e => setRejectNote(e.target.value)}
                placeholder="Explain why this proposal is being rejected (will be sent to creator)..."
                rows={3}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-red-500/50 resize-none"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => { onReject(proposal.id, rejectNote); setRejecting(false); }}
                  disabled={!rejectNote.trim()}
                  className="flex-1 py-2 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg text-sm font-medium hover:bg-red-500/20 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Confirm Rejection
                </button>
                <button
                  onClick={() => setRejecting(false)}
                  className="px-4 py-2 bg-gray-800 text-gray-400 rounded-lg text-sm hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function ProposalsPage() {
  const [filter, setFilter] = useState<Filter>('pending');
  const [proposals, setProposals] = useState(mockProposals);

  function handleApprove(id: string) {
    setProposals(prev => prev.map(p =>
      p.id === id ? { ...p, status: 'approved' as const, reviewedAt: new Date().toISOString() } : p
    ));
  }

  function handleReject(id: string, note: string) {
    setProposals(prev => prev.map(p =>
      p.id === id ? { ...p, status: 'rejected' as const, reviewedAt: new Date().toISOString(), reviewNote: note } : p
    ));
  }

  const filtered = proposals.filter(p => filter === 'all' || p.status === filter);
  const pendingCount = proposals.filter(p => p.status === 'pending').length;

  const tabs: { value: Filter; label: string; count: number }[] = [
    { value: 'pending', label: 'Pending', count: proposals.filter(p => p.status === 'pending').length },
    { value: 'approved', label: 'Approved', count: proposals.filter(p => p.status === 'approved').length },
    { value: 'rejected', label: 'Rejected', count: proposals.filter(p => p.status === 'rejected').length },
    { value: 'all', label: 'All', count: proposals.length },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin" className="p-2 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors">
          <ChevronLeft size={16} className="text-gray-400" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-white">Market Proposals</h1>
          <p className="text-sm text-gray-400">Review and manage community market submissions</p>
        </div>
      </div>

      {/* Alert if pending */}
      {pendingCount > 0 && (
        <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-xl p-3 mb-6 flex items-center gap-2">
          <AlertCircle size={15} className="text-yellow-400 shrink-0" />
          <p className="text-sm text-yellow-400">
            <span className="font-bold">{pendingCount}</span> proposal{pendingCount > 1 ? 's' : ''} need your review
          </p>
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-1 mb-6 bg-gray-900 p-1 rounded-lg w-fit border border-gray-800">
        {tabs.map(tab => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
              filter === tab.value ? 'bg-[#00d4aa] text-black' : 'text-gray-400 hover:text-white'
            )}
          >
            {tab.label}
            <span className={cn(
              'text-xs rounded-full px-1.5 py-0.5 min-w-[20px] text-center font-bold',
              filter === tab.value ? 'bg-black/20 text-black' : 'bg-gray-800 text-gray-400'
            )}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Proposals list */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <CheckCircle size={40} className="text-[#00d4aa] mx-auto mb-3 opacity-40" />
          <p className="text-gray-400 text-sm">No {filter === 'all' ? '' : filter} proposals</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(proposal => (
            <ProposalCard
              key={proposal.id}
              proposal={proposal}
              onApprove={handleApprove}
              onReject={handleReject}
            />
          ))}
        </div>
      )}
    </div>
  );
}
