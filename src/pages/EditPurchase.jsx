import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import api from "../api";
import PurchaseForm from "../components/PurchaseForm";

export default function EditPurchase() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [purchase, setPurchase] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/purchases/${id}`)
      .then((r) => setPurchase(r.data))
      .catch(() => navigate("/purchases"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (data) => {
    await api.put(`/purchases/${id}`, data);
    navigate("/purchases");
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-slate-400 text-sm">
      Loading…</div>
  );

  if (!purchase) return (
    <div className="flex items-center justify-center h-64 text-red-400 text-sm">
      Purchase not found</div>
  );

  return (
    <div className="fade-in space-y-5">
      <div>
        <Link to="/purchases" className="text-slate-400 hover:text-slate-600 transition-colors text-sm mb-3 inline-block">
          ← Back to Purchases
        </Link>
        <h1 className="font-display text-2xl font-bold text-slate-900">Edit Purchase</h1>
        <p className="text-sm text-slate-500 mt-0.5">{purchase.purchaseNumber}</p>
      </div>

      <PurchaseForm initialData={purchase} onSubmit={handleSubmit} submitLabel="Update Purchase" />
    </div>
  );
}
