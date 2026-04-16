import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import StatusBadge from "../components/StatusBadge";

export default function DCList() {
  const [dcs, setDcs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [updatingId, setUpdatingId] = useState(null);
  const limit = 15;

  const fetchDCs = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;
      const { data } = await api.get("/dc", { params });
      setDcs(data.data);
      setTotal(data.total);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  useEffect(() => {
    const t = setTimeout(fetchDCs, 300);
    return () => clearTimeout(t);
  }, [fetchDCs]);

  const updateStatus = async (id, status) => {
    setUpdatingId(id);
    try {
      await api.patch(`/dc/${id}/status`, { status });
      fetchDCs();
    } finally {
      setUpdatingId(null);
    }
  };

  const deleteDC = async (id, dcNumber) => {
    if (!confirm(`Delete ${dcNumber}? This cannot be undone.`)) return;
    await api.delete(`/dc/${id}`);
    fetchDCs();
  };

  const printInvoice = (id) => {
    const printWindow = window.open(`/api/pdf/${id}`, "_blank");
    printWindow.addEventListener('load', () => {
      printWindow.print();
    });
  };

  const printDC = (id) => {
    const printWindow = window.open(`/api/pdf/dc/${id}`, "_blank");
    printWindow.addEventListener('load', () => {
      printWindow.print();
    });
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="fade-in space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Challans</h1>
          <p className="text-sm text-slate-500 mt-0.5">{total} total records</p>
        </div>
        <Link to="/challans/new" className="btn-primary">
          <span>＋</span> New Challan
        </Link>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-3 items-center">
        <input
          type="text"
          placeholder="Search by DC number or customer…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="input flex-1 min-w-[200px]"
        />
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="input w-auto min-w-[130px]"
        >
          <option value="">All Status</option>
          <option value="invoice">Invoice</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
        {(search || statusFilter) && (
          <button
            onClick={() => { setSearch(""); setStatusFilter(""); setPage(1); }}
            className="btn-secondary text-xs"
          >
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">DC No.</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Customer</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Items</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Date</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400 text-sm">
                    Loading…
                  </td>
                </tr>
              ) : dcs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400 text-sm">
                    No challans found.{" "}
                    <Link to="/challans/new" className="text-blue-600 underline">
                      Create one
                    </Link>
                  </td>
                </tr>
              ) : (
                dcs.map((dc) => (
                  <tr key={dc._id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                        {dc.dcNumber}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800">{dc.customerName}</div>
                      {dc.customerPhone && (
                        <div className="text-xs text-slate-400 font-mono">{dc.customerPhone}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {dc.items.length} item{dc.items.length !== 1 ? "s" : ""}
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs whitespace-nowrap">
                      {new Date(dc.date).toLocaleDateString("en-IN", {
                        day: "2-digit", month: "short", year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={dc.status}
                        disabled={updatingId === dc._id}
                        onChange={(e) => updateStatus(dc._id, e.target.value)}
                        className="text-xs border border-slate-200 rounded-md px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                      >
                        <option value="invoice">Invoice</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => printInvoice(dc._id)}
                          title="Print Invoice (with pricing)"
                          className="p-1.5 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-md transition-colors"
                        >
                          💰
                        </button>
                        <button
                          onClick={() => printDC(dc._id)}
                          title="Print Delivery Challan"
                          className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                        >
                          🖨
                        </button>
                        <Link
                          to={`/challans/edit/${dc._id}`}
                          title="Edit"
                          className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-colors"
                        >
                          ✏
                        </Link>
                        <button
                          onClick={() => deleteDC(dc._id, dc.dcNumber)}
                          title="Delete"
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        >
                          🗑
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary text-xs px-3 py-1.5"
              >
                ← Prev
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="btn-secondary text-xs px-3 py-1.5"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
