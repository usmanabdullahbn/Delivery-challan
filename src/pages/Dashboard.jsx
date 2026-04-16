import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import StatusBadge from "../components/StatusBadge";

function StatCard({ label, value, color, icon }) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl ${color}`}>
        {icon}
      </div>
      <div>
        <div className="text-2xl font-display font-bold text-slate-900">{value}</div>
        <div className="text-xs text-slate-500 font-medium mt-0.5">{label}</div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/dc/stats/summary")
      .then((r) => setStats(r.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-slate-400 text-sm">
      Loading dashboard…
    </div>
  );

  return (
    <div className="fade-in space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">Overview of your delivery challans</p>
        </div>
        <Link to="/challans/new" className="btn-primary">
          <span>＋</span> New Challan
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Challans" value={stats?.total ?? 0} color="bg-blue-50" icon="📋" />
        <StatCard label="Delivered" value={stats?.delivered ?? 0} color="bg-emerald-50" icon="✅" />
        <StatCard label="Invoice" value={stats?.invoice ?? 0} color="bg-amber-50" icon="📄" />
        <StatCard label="Cancelled" value={stats?.cancelled ?? 0} color="bg-red-50" icon="❌" />
      </div>

      {/* Recent */}
      <div className="card">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800 text-sm">Recent Challans</h2>
          <Link to="/challans" className="text-xs text-blue-600 hover:underline font-medium">
            View all →
          </Link>
        </div>
        {stats?.recent?.length === 0 ? (
          <div className="p-8 text-center text-slate-400 text-sm">
            No challans yet. <Link to="/challans/new" className="text-blue-600 underline">Create your first one</Link>.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {stats?.recent?.map((dc) => (
              <div key={dc._id} className="px-5 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                    {dc.dcNumber}
                  </span>
                  <span className="text-sm font-medium text-slate-800">{dc.customerName}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400">
                    {new Date(dc.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                  </span>
                  <StatusBadge status={dc.status} />
                  <Link to={`/challans/edit/${dc._id}`} className="text-xs text-slate-400 hover:text-blue-600 transition-colors">
                    Edit →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
