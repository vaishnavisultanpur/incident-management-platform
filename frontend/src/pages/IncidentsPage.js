import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { incidentApi, userApi } from '../api';
import { Badge, Card, Button, Input, Select, LoadingState, ErrorState, EmptyState, Pagination } from '../components/ui';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import CreateIncidentModal from '../components/incidents/CreateIncidentModal';
import toast from 'react-hot-toast';

const STATUSES = ['', 'OPEN', 'INVESTIGATING', 'IDENTIFIED', 'MONITORING', 'RESOLVED', 'CLOSED'];
const SEVERITIES = ['', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];

export default function IncidentsPage() {
  const { isManager } = useAuth();
  const [incidents, setIncidents] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [filters, setFilters] = useState({ status: '', severity: '', search: '', page: 1 });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { page: filters.page, limit: 20 };
      if (filters.status) params.status = filters.status;
      if (filters.severity) params.severity = filters.severity;
      if (filters.search) params.search = filters.search;
      const res = await incidentApi.list(params);
      setIncidents(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load incidents');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  // Debounce search
  const [searchInput, setSearchInput] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setFilters(p => ({ ...p, search: searchInput, page: 1 })), 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Incidents</h1>
          {pagination && <p className="text-sm text-gray-500 mt-0.5">{pagination.total} total</p>}
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Incident
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input
              placeholder="Search incidents..."
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
            />
          </div>
          <Select value={filters.status} onChange={e => setFilters(p => ({ ...p, status: e.target.value, page: 1 }))}>
            {STATUSES.map(s => <option key={s} value={s}>{s || 'All Status'}</option>)}
          </Select>
          <Select value={filters.severity} onChange={e => setFilters(p => ({ ...p, severity: e.target.value, page: 1 }))}>
            {SEVERITIES.map(s => <option key={s} value={s}>{s || 'All Severity'}</option>)}
          </Select>
        </div>
      </Card>

      {/* Table */}
      {loading ? <LoadingState /> : error ? <ErrorState message={error} onRetry={load} /> : (
        <Card>
          {incidents.length === 0 ? (
            <EmptyState
              title="No incidents found"
              description={filters.search || filters.status || filters.severity ? 'Try adjusting your filters.' : 'Create your first incident to get started.'}
              action={<Button onClick={() => setShowCreate(true)}>Create Incident</Button>}
            />
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100">
                      {['Title', 'Severity', 'Status', 'Assigned To', 'Created', 'Comments'].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {incidents.map(inc => (
                      <tr key={inc.id} className="hover:bg-gray-50 transition-colors group">
                        <td className="px-4 py-3">
                          <Link to={`/incidents/${inc.id}`} className="text-sm font-medium text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
                            {inc.title}
                          </Link>
                          <p className="text-xs text-gray-400 mt-0.5 truncate">by {inc.createdBy?.name}</p>
                        </td>
                        <td className="px-4 py-3"><Badge variant={inc.severity}>{inc.severity}</Badge></td>
                        <td className="px-4 py-3"><Badge variant={inc.status}>{inc.status}</Badge></td>
                        <td className="px-4 py-3 text-sm text-gray-600">{inc.assignedTo?.name || <span className="text-gray-300">—</span>}</td>
                        <td className="px-4 py-3 text-xs text-gray-400">{formatDistanceToNow(new Date(inc.createdAt), { addSuffix: true })}</td>
                        <td className="px-4 py-3 text-sm text-gray-500">{inc._count?.comments || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile list */}
              <div className="md:hidden divide-y divide-gray-100">
                {incidents.map(inc => (
                  <Link key={inc.id} to={`/incidents/${inc.id}`} className="block px-4 py-3 hover:bg-gray-50">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-gray-900 flex-1">{inc.title}</p>
                      <Badge variant={inc.severity}>{inc.severity}</Badge>
                    </div>
                    <div className="flex gap-2 mt-1.5">
                      <Badge variant={inc.status}>{inc.status}</Badge>
                      <span className="text-xs text-gray-400">{formatDistanceToNow(new Date(inc.createdAt), { addSuffix: true })}</span>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="px-4 border-t border-gray-100">
                <Pagination pagination={pagination} onPageChange={p => setFilters(prev => ({ ...prev, page: p }))} />
              </div>
            </>
          )}
        </Card>
      )}

      <CreateIncidentModal open={showCreate} onClose={() => setShowCreate(false)} onCreated={() => { setShowCreate(false); load(); }} />
    </div>
  );
}