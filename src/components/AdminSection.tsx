import { Check, Lock, RefreshCw, Search, Trash2, Users } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { InquiryCounts, InquiryStatus, TableInquiry } from '../shared/types';
import { ALLOWED_INQUIRY_STATUSES } from '../shared/validation';

interface AdminSectionProps {
  token: string | null;
  onTokenChange: (token: string | null) => void;
}

const STATUS_FILTERS: ('All' | InquiryStatus)[] = ['All', ...ALLOWED_INQUIRY_STATUSES];

function getStatusTextStyle(status: InquiryStatus): string {
  switch (status) {
    case 'Confirmed':
      return 'text-[#1B4332] font-semibold';
    case 'Seated':
      return 'text-[#1E40AF] font-semibold';
    case 'Cancelled':
      return 'text-[#8B1E1E] font-medium';
    case 'Pending':
    default:
      return 'text-[#9A5B13] font-semibold';
  }
}

export function AdminSection({ token, onTokenChange }: AdminSectionProps) {
  const [setupConfigured, setSetupConfigured] = useState<boolean | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [inquiries, setInquiries] = useState<TableInquiry[]>([]);
  const [counts, setCounts] = useState<InquiryCounts>({
    total: 0,
    pending: 0,
    confirmed: 0,
    seated: 0,
    cancelled: 0,
  });
  const [statusFilter, setStatusFilter] = useState<'All' | InquiryStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const checkAdminStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/status');
      const data = (await res.json()) as { configured?: boolean };
      setSetupConfigured(Boolean(data.configured));
    } catch {
      setSetupConfigured(true);
    }
  }, []);

  useEffect(() => {
    void checkAdminStatus();
  }, [checkAdminStatus]);

  const loadInquiries = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setFetchError(null);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (searchQuery.trim()) params.set('q', searchQuery.trim());

      const res = await fetch(`/api/inquiries?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        onTokenChange(null);
        setAuthError('Your admin session expired. Please sign in again.');
        return;
      }

      const data = (await res.json()) as {
        inquiries?: TableInquiry[];
        counts?: InquiryCounts;
        error?: string;
      };

      if (!res.ok) {
        setFetchError(data.error || 'Unable to load table inquiries.');
        return;
      }

      setInquiries(data.inquiries ?? []);
      if (data.counts) {
        setCounts(data.counts);
      }
    } catch {
      setFetchError('Network error while loading inquiries.');
    } finally {
      setLoading(false);
    }
  }, [token, statusFilter, searchQuery, onTokenChange]);

  useEffect(() => {
    if (token) {
      void loadInquiries();
    }
  }, [token, loadInquiries]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!passcodeInput.trim()) {
      setAuthError('Please enter an admin passcode.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const endpoint = setupConfigured ? '/api/admin/login' : '/api/admin/setup';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput.trim() }),
      });

      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }

      setPasscodeInput('');
      setSetupConfigured(true);
      onTokenChange(data.token);
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleStatusUpdate = async (id: string, nextStatus: InquiryStatus) => {
    if (!token) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.status === 401) {
        onTokenChange(null);
        return;
      }

      if (res.ok) {
        await loadInquiries();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!token) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        onTokenChange(null);
        return;
      }

      if (res.ok) {
        await loadInquiries();
      }
    } finally {
      setBusyId(null);
    }
  };

  if (!token) {
    return (
      <section aria-labelledby="admin-auth-heading" className="py-12 sm:py-16">
        <div className="max-w-[480px] mx-auto px-4">
          <div className="p-6 sm:p-8 rounded-xl bg-white border border-[#E4E1D8] space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#1B4332]">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Host &amp; Manager Access</span>
              </div>
              <h1
                id="admin-auth-heading"
                className="font-display text-2xl sm:text-3xl font-semibold text-[#181816]"
              >
                {setupConfigured === false ? 'Set Up Admin Passcode' : 'Admin Sign In'}
              </h1>
              <p className="text-sm text-[#5C5A54] leading-relaxed">
                {setupConfigured === false
                  ? 'Create an admin passcode (at least 6 characters) to protect guest phone numbers and manage table inquiries.'
                  : 'Enter your host desk passcode to review, confirm, or clear table inquiry submissions.'}
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-[#FDF2F2] border border-[#E5B7B7] text-sm text-[#8B1E1E]"
              >
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-passcode"
                  className="block text-sm font-medium text-[#181816]"
                >
                  {setupConfigured === false ? 'Choose Admin Passcode' : 'Admin Passcode'}
                </label>
                <input
                  id="admin-passcode"
                  type="password"
                  required
                  minLength={6}
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder={setupConfigured === false ? 'Minimum 6 characters' : 'Enter passcode'}
                  className="w-full px-3.5 py-2.5 text-sm rounded-md bg-white border border-[#D8D4CA] text-[#181816] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
                />
              </div>

              <button
                type="submit"
                disabled={authSubmitting || setupConfigured === null}
                className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#1B4332] hover:bg-[#133024] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
              >
                {authSubmitting
                  ? 'Verifying...'
                  : setupConfigured === false
                    ? 'Save Passcode & Open Admin'
                    : 'Unlock Table Inquiries'}
              </button>
            </form>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="admin-heading" className="py-12 sm:py-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Admin Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E4E1D8]">
          <div className="space-y-2">
            <p className="text-xs font-medium tracking-wide text-[#5C5A54]">
              Host Stand Operations
            </p>
            <h1
              id="admin-heading"
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#181816]"
            >
              Table Inquiry Submissions
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void loadInquiries()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#181816] bg-white border border-[#D8D4CA] hover:bg-[#EFEDE6] rounded-md transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => onTokenChange(null)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#5C5A54] bg-white border border-[#D8D4CA] hover:text-[#181816] hover:bg-[#EFEDE6] rounded-md transition-colors cursor-pointer"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              Lock
            </button>
          </div>
        </div>

        {/* 4-Column KPI Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-xl bg-white border border-[#E4E1D8]">
            <p className="text-xs font-medium text-[#5C5A54]">Total Inquiries</p>
            <p className="mt-1.5 text-2xl font-semibold text-[#181816] tabular-nums">
              {counts.total}
            </p>
          </div>
          <div className="p-5 rounded-xl bg-white border border-[#E4E1D8]">
            <p className="text-xs font-medium text-[#5C5A54]">Pending Review</p>
            <p className="mt-1.5 text-2xl font-semibold text-[#9A5B13] tabular-nums">
              {counts.pending}
            </p>
          </div>
          <div className="p-5 rounded-xl bg-white border border-[#E4E1D8]">
            <p className="text-xs font-medium text-[#5C5A54]">Confirmed</p>
            <p className="mt-1.5 text-2xl font-semibold text-[#1B4332] tabular-nums">
              {counts.confirmed}
            </p>
          </div>
          <div className="p-5 rounded-xl bg-white border border-[#E4E1D8]">
            <p className="text-xs font-medium text-[#5C5A54]">Seated</p>
            <p className="mt-1.5 text-2xl font-semibold text-[#1E40AF] tabular-nums">
              {counts.seated}
            </p>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div
            role="group"
            aria-label="Filter inquiries by status"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#EFEDE6] border border-[#E4E1D8] rounded-lg"
          >
            {STATUS_FILTERS.map((status) => {
              const isActive = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#181816] shadow-xs font-semibold'
                      : 'text-[#5C5A54] hover:text-[#181816]'
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <label htmlFor="admin-search" className="sr-only">
              Search guest name, phone, or reference code
            </label>
            <Search
              className="w-4 h-4 text-[#5C5A54] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="admin-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, phone, or code..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E4E1D8] rounded-lg text-[#181816] placeholder:text-[#8A867C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]"
            />
          </div>
        </div>

        {/* Error State */}
        {fetchError && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-[#FDF2F2] border border-[#E5B7B7] text-sm text-[#8B1E1E]"
          >
            {fetchError}
          </div>
        )}

        {/* Table / Empty / Loading */}
        {loading ? (
          <div className="p-10 rounded-xl bg-white border border-[#E4E1D8] text-center text-sm text-[#5C5A54]">
            Loading table inquiries...
          </div>
        ) : inquiries.length === 0 ? (
          <div className="p-12 rounded-xl bg-white border border-[#E4E1D8] text-center space-y-2">
            <p className="font-display text-xl font-semibold text-[#181816]">
              No table inquiries match this filter
            </p>
            <p className="text-sm text-[#5C5A54]">
              New reservations submitted from the Contact page will appear here immediately.
            </p>
          </div>
        ) : (
          <div className="rounded-xl bg-white border border-[#E4E1D8] overflow-hidden">
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#E4E1D8] bg-[#FAF9F6] text-xs font-medium text-[#5C5A54]">
                    <th className="py-3.5 px-5">Reference</th>
                    <th className="py-3.5 px-5">Guest &amp; Phone</th>
                    <th className="py-3.5 px-5">Date &amp; Time</th>
                    <th className="py-3.5 px-5">Party</th>
                    <th className="py-3.5 px-5">Status</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E1D8]">
                  {inquiries.map((inq) => {
                    const isBusy = busyId === inq.id;
                    return (
                      <tr key={inq.id} className="hover:bg-[#FAF9F6] transition-colors">
                        <td className="py-4 px-5 align-top font-mono-code text-xs font-medium text-[#181816]">
                          {inq.referenceCode}
                        </td>
                        <td className="py-4 px-5 align-top">
                          <p className="font-semibold text-[#181816]">{inq.name}</p>
                          <p className="text-xs text-[#5C5A54] tabular-nums">{inq.phone}</p>
                          {inq.notes && (
                            <p className="mt-1 text-xs text-[#5C5A54] max-w-xs">{inq.notes}</p>
                          )}
                        </td>
                        <td className="py-4 px-5 align-top tabular-nums">
                          <p className="font-medium text-[#181816]">{inq.date}</p>
                          <p className="text-xs text-[#5C5A54]">{inq.timeSlot}</p>
                        </td>
                        <td className="py-4 px-5 align-top tabular-nums text-[#181816]">
                          {inq.guests} {inq.guests === 1 ? 'guest' : 'guests'}
                        </td>
                        <td className="py-4 px-5 align-top">
                          <span className={`text-xs ${getStatusTextStyle(inq.status)}`}>
                            {inq.status}
                          </span>
                        </td>
                        <td className="py-4 px-5 align-top text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {inq.status !== 'Confirmed' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                aria-label={`Confirm inquiry for ${inq.name}`}
                                onClick={() => void handleStatusUpdate(inq.id, 'Confirmed')}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#1B4332] bg-[#EAF0EC] hover:bg-[#DCE7DF] disabled:opacity-50 rounded transition-colors cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                Confirm
                              </button>
                            )}
                            {inq.status !== 'Seated' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                aria-label={`Mark ${inq.name} as seated`}
                                onClick={() => void handleStatusUpdate(inq.id, 'Seated')}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#1E40AF] bg-[#EFF6FF] hover:bg-[#DBEAFE] disabled:opacity-50 rounded transition-colors cursor-pointer"
                              >
                                <Users className="w-3.5 h-3.5" aria-hidden="true" />
                                Seat
                              </button>
                            )}
                            {inq.status !== 'Cancelled' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                aria-label={`Cancel inquiry for ${inq.name}`}
                                onClick={() => void handleStatusUpdate(inq.id, 'Cancelled')}
                                className="px-2.5 py-1.5 text-xs font-medium text-[#5C5A54] bg-[#EFEDE6] hover:bg-[#E4E1D8] disabled:opacity-50 rounded transition-colors cursor-pointer"
                              >
                                Cancel
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={isBusy}
                              aria-label={`Delete inquiry for ${inq.name}`}
                              onClick={() => void handleDelete(inq.id)}
                              className="p-1.5 text-[#8B1E1E] hover:bg-[#FDF2F2] disabled:opacity-50 rounded transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card Stack */}
            <div className="md:hidden divide-y divide-[#E4E1D8]">
              {inquiries.map((inq) => {
                const isBusy = busyId === inq.id;
                return (
                  <div key={inq.id} className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-mono-code text-xs text-[#5C5A54]">
                          {inq.referenceCode}
                        </p>
                        <p className="font-semibold text-[#181816]">{inq.name}</p>
                        <p className="text-xs text-[#5C5A54] tabular-nums">{inq.phone}</p>
                      </div>
                      <span className={`text-xs ${getStatusTextStyle(inq.status)}`}>
                        {inq.status}
                      </span>
                    </div>

                    <div className="text-xs text-[#5C5A54] tabular-nums flex flex-wrap gap-3">
                      <span>{inq.date}</span>
                      <span>·</span>
                      <span>{inq.timeSlot}</span>
                      <span>·</span>
                      <span>
                        {inq.guests} {inq.guests === 1 ? 'guest' : 'guests'}
                      </span>
                    </div>

                    {inq.notes && <p className="text-xs text-[#5C5A54]">{inq.notes}</p>}

                    <div className="pt-1 flex flex-wrap items-center gap-2">
                      {inq.status !== 'Confirmed' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          aria-label={`Confirm inquiry for ${inq.name}`}
                          onClick={() => void handleStatusUpdate(inq.id, 'Confirmed')}
                          className="px-3 py-1.5 text-xs font-medium text-[#1B4332] bg-[#EAF0EC] rounded cursor-pointer"
                        >
                          Confirm
                        </button>
                      )}
                      {inq.status !== 'Seated' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          aria-label={`Mark ${inq.name} as seated`}
                          onClick={() => void handleStatusUpdate(inq.id, 'Seated')}
                          className="px-3 py-1.5 text-xs font-medium text-[#1E40AF] bg-[#EFF6FF] rounded cursor-pointer"
                        >
                          Seat
                        </button>
                      )}
                      {inq.status !== 'Cancelled' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          aria-label={`Cancel inquiry for ${inq.name}`}
                          onClick={() => void handleStatusUpdate(inq.id, 'Cancelled')}
                          className="px-3 py-1.5 text-xs font-medium text-[#5C5A54] bg-[#EFEDE6] rounded cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={isBusy}
                        aria-label={`Delete inquiry for ${inq.name}`}
                        onClick={() => void handleDelete(inq.id)}
                        className="px-3 py-1.5 text-xs font-medium text-[#8B1E1E] bg-[#FDF2F2] rounded cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
