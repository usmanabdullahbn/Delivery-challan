export default function StatusBadge({ status }) {
  const map = {
    delivered: "badge-delivered",
    invoice: "badge-invoice",
    cancelled: "badge-cancelled",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold capitalize border ${map[status] || "bg-slate-100 text-slate-600 border-slate-200"}`}>
      {status}
    </span>
  );
}
