import { useNavigate, Link } from "react-router-dom";
import api from "../api";
import PurchaseForm from "../components/PurchaseForm";

export default function CreatePurchase() {
  const navigate = useNavigate();

  const handleSubmit = async (data) => {
    await api.post("/purchases", data);
    navigate("/purchases");
  };

  return (
    <div className="fade-in space-y-5">
      <div>
        <Link to="/purchases" className="text-slate-400 hover:text-slate-600 transition-colors text-sm mb-3 inline-block">
          ← Back to Purchases
        </Link>
        <h1 className="font-display text-2xl font-bold text-slate-900">New Purchase Order</h1>
        <p className="text-sm text-slate-500 mt-0.5">Create a new purchase order from vendor</p>
      </div>

      <PurchaseForm onSubmit={handleSubmit} submitLabel="Create Purchase" />
    </div>
  );
}
