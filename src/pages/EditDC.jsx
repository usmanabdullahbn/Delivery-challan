import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import api from "../api";
import DCForm from "../components/DCForm";

export default function EditDC() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [dc, setDc] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/dc/${id}`)
      .then((r) => setDc(r.data))
      .catch(() => navigate("/challans"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (data) => {
    await api.put(`/dc/${id}`, data);
    navigate("/challans");
  };

  const printInvoice = () => {
    const printWindow = window.open(`/api/pdf/${id}`, "_blank");
    printWindow.addEventListener('load', () => {
      printWindow.print();
    });
  };

  const printDC = () => {
    const printWindow = window.open(`/api/pdf/dc/${id}`, "_blank");
    printWindow.addEventListener('load', () => {
      printWindow.print();
    });
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-slate-400 text-sm">
      Loading…
    </div>
  );

  return (
    <div className="fade-in space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/challans" className="text-slate-400 hover:text-slate-600 transition-colors text-sm">
            ← Back
          </Link>
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Edit Challan
            </h1>
            <p className="text-sm text-slate-500 mt-0.5 font-mono">{dc?.dcNumber}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={printInvoice} className="btn-secondary">
            💰 Print Invoice
          </button>
          <button onClick={printDC} className="btn-secondary">
            🖨 Print DC
          </button>
        </div>
      </div>

      {dc && <DCForm initialData={dc} onSubmit={handleSubmit} submitLabel="Save Changes" />}
    </div>
  );
}
