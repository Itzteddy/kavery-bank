import React, { useEffect, useState, useCallback } from 'react';
import { adminService } from '../../services/adminService';
import { AuditLog, PagedResponse } from '../../types';
import { SearchBar } from '../../components/ui/SearchBar';
import { Pagination } from '../../components/ui/Pagination';
import { TableSkeleton } from '../../components/ui/LoadingSkeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { useDebounce } from '../../hooks/useDebounce';
import { Shield, Search } from 'lucide-react';
import { formatDateTime } from '../../utils/formatters';
import toast from 'react-hot-toast';

export const AdminAuditLogs: React.FC = () => {
  const [logs, setLogs] = useState<PagedResponse<AuditLog>>({
    content: [],
    totalElements: 0,
    totalPages: 0,
    currentPage: 0,
    size: 20,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);

  const fetchLogs = useCallback(async (page: number, searchQuery: string) => {
    setLoading(true);
    setError('');
    try {
      const data = await adminService.getAuditLogs(page, 20, searchQuery.trim());
      setLogs(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs(currentPage, debouncedSearch);
  }, [currentPage, debouncedSearch, fetchLogs]);

  const handlePageChange = (page: number) => setCurrentPage(page);

  const resultBadge = (result: string) => {
    const classes =
      result === 'SUCCESS'
        ? 'bg-green-50 text-green-600'
        : result === 'FAILURE'
          ? 'bg-red-50 text-red-600'
          : 'bg-yellow-50 text-yellow-600';
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${classes}`}>
        {result}
      </span>
    );
  };

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-primary-50 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
          <Shield className="w-5 h-5 text-primary-500" />
        </div>
        <div>
          <h1 className="page-title">Audit Logs</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Complete audit trail of all system actions</p>
        </div>
      </div>

      <div className="card mb-6">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by user email or action..." />
      </div>

      {error ? (
        <div className="card">
          <ErrorState message={error} onRetry={() => fetchLogs(currentPage, debouncedSearch)} />
        </div>
      ) : loading ? (
        <TableSkeleton rows={8} cols={6} />
      ) : logs.content.length === 0 ? (
        <div className="card">
          <EmptyState
            title="No audit logs found"
            description="No audit records match your search."
            icon={<Search className="w-8 h-8 text-gray-400" />}
          />
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 text-left text-gray-500 dark:text-gray-400">
                  <th className="px-4 py-3 font-medium">Timestamp</th>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Action</th>
                  <th className="px-4 py-3 font-medium">Entity</th>
                  <th className="px-4 py-3 font-medium">Result</th>
                </tr>
              </thead>
              <tbody>
                {logs.content.map((log) => (
                  <tr
                    key={log.id}
                    className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <td className="px-4 py-3 whitespace-nowrap text-gray-600 dark:text-gray-300">{formatDateTime(log.createdAt)}</td>
                    <td className="px-4 py-3 text-gray-900 dark:text-white">{log.userEmail || 'System'}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                        {log.userRole || '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{log.action}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                      {log.entityType || '—'}
                      {log.entityId ? ` #${log.entityId}` : ''}
                    </td>
                    <td className="px-4 py-3">{resultBadge(log.result)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={logs.currentPage}
            totalPages={Math.max(logs.totalPages, 1)}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
};