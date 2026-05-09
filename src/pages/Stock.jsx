import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import Modal from "../components/Modal";

const emptyStockForm = {
  quantity: "",
  date: new Date().toISOString().slice(0, 10),
  doc: "",
  notes: "",
};

export default function Stock() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState(null); // "in" or "out"
  const [selectedProductForModal, setSelectedProductForModal] = useState(null);
  const [form, setForm] = useState(emptyStockForm);
  const [saving, setSaving] = useState(false);
  const [movements, setMovements] = useState([]);
  const [showMovements, setShowMovements] = useState(false);
  const [selectedProductForMovements, setSelectedProductForMovements] = useState(null);
  const [movementLoading, setMovementLoading] = useState(false);
  const navigate = useNavigate();

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/stock");
      setProducts(data);
    } catch (err) {
      alert("Error fetching products: " + err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.code.toLowerCase().includes(search.toLowerCase())
  );

  const lowStockProducts = filteredProducts.filter(
    (p) => p.stock <= p.minStockLevel
  );

  const openModal = (product, type) => {
    setSelectedProductForModal(product);
    setModalType(type);
    setForm(emptyStockForm);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedProductForModal(null);
    setModalType(null);
    setForm(emptyStockForm);
  };

  const handleSave = async () => {
    // Validation checks
    const qty = Number(form.quantity);
    
    if (!form.quantity || qty < 1 || isNaN(qty)) {
      return alert("Please enter a valid quantity (must be greater than 0)");
    }
    
    if (!form.date) {
      return alert("Please select a date");
    }
    
    if (!form.doc || !form.doc.trim()) {
      return alert("Please enter a document number");
    }

    // For stock out, check if we have enough stock
    if (modalType === "out" && qty > selectedProductForModal.stock) {
      return alert(
        `Insufficient stock! Available: ${selectedProductForModal.stock}, Requested: ${qty}`
      );
    }

    setSaving(true);
    try {
      const payload = {
        quantity: qty,
        date: form.date,
        doc: form.doc.trim(),
        notes: form.notes || "",
      };

      console.log(`Submitting ${modalType} stock:`, payload);

      const endpoint =
        modalType === "in"
          ? `/stock/${selectedProductForModal._id}/stock-in`
          : `/stock/${selectedProductForModal._id}/stock-out`;

      const response = await api.post(endpoint, payload);
      
      console.log(`${modalType} stock response:`, response.data);

      closeModal();
      fetchProducts();
      alert(
        `Stock ${modalType === "in" ? "added" : "removed"} successfully!`
      );
    } catch (err) {
      console.error("Stock operation error:", err);
      const errorMsg = err.response?.data?.error || err.message || "Unknown error occurred";
      alert("Error: " + errorMsg);
    } finally {
      setSaving(false);
    }
  };

  const fetchMovements = async (productId) => {
    setMovementLoading(true);
    try {
      const { data } = await api.get(
        `/stock/${productId}/movements?limit=100`
      );
      setMovements(data.data || []);
    } catch (err) {
      alert("Error fetching movements: " + err.message);
    }
    setMovementLoading(false);
  };

  const toggleMovements = (product) => {
    if (showMovements && selectedProductForMovements?._id === product._id) {
      setShowMovements(false);
      setSelectedProductForMovements(null);
    } else {
      setSelectedProductForMovements(product);
      setShowMovements(true);
      fetchMovements(product._id);
    }
  };

  const getReasonLabel = (reason) => {
    const labels = {
      manual_in: "Manual Stock In",
      manual_out: "Manual Stock Out",
      dc_created: "Delivery Challan Created",
      dc_deleted: "Delivery Challan Deleted",
      dc_updated: "Delivery Challan Updated",
    };
    return labels[reason] || reason;
  };

  const getReasonColor = (reason) => {
    if (reason.includes("manual_in") || reason.includes("deleted"))
      return "bg-green-50 text-green-700";
    if (reason.includes("manual_out") || reason.includes("created"))
      return "bg-red-50 text-red-700";
    return "bg-yellow-50 text-yellow-700";
  };

  return (
    <div className="fade-in space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Stock Management
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage product stock levels
          </p>
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStockProducts.length > 0 && (
        <div className="card bg-amber-50 border border-amber-200 p-4">
          <h3 className="font-semibold text-amber-900 text-sm flex items-center gap-2">
            <span>⚠️</span>
            Low Stock Alert
          </h3>
          <p className="text-sm text-amber-800 mt-2">
            {lowStockProducts.length} product(s) are at or below minimum stock
            level:
          </p>
          <div className="mt-3 space-y-2">
            {lowStockProducts.map((p) => (
              <div
                key={p._id}
                className="flex items-center justify-between bg-white px-3 py-2 rounded text-sm"
              >
                <span className="font-medium text-slate-700">
                  {p.name}
                </span>
                <span className="text-amber-600 font-semibold">
                  {p.stock} {p.unit} (Min: {p.minStockLevel})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search */}
      <div className="card p-4">
        <input
          type="text"
          placeholder="Search products by name or code..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input w-full"
        />
      </div>

      {/* Products Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-slate-500">
            Loading products...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            No products found
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold text-slate-700">
                    Product
                  </th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-700">
                    Code
                  </th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-700">
                    Current Stock
                  </th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-700">
                    Min Level
                  </th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-700">
                    Status
                  </th>
                  <th className="text-right px-5 py-3 font-semibold text-slate-700">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredProducts.map((product) => {
                  const isLowStock = product.stock <= product.minStockLevel;
                  return (
                    <tr key={product._id} className="hover:bg-slate-50">
                      <td className="px-5 py-3 font-medium text-slate-900">
                        <div>
                          <div className="font-semibold">{product.name}</div>
                          <div className="text-xs text-slate-500">
                            {product.unit}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        {product.code || "-"}
                      </td>
                      <td className="px-5 py-3">
                        <div
                          className={`font-semibold text-lg ${
                            isLowStock
                              ? "text-red-600"
                              : "text-green-600"
                          }`}
                        >
                          {product.stock}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        {product.minStockLevel}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-block px-2.5 py-1 text-xs font-semibold rounded-full ${
                            isLowStock
                              ? "bg-red-100 text-red-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {isLowStock ? "Low Stock" : "OK"}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openModal(product, "in")}
                            className="px-3 py-1.5 text-xs font-semibold bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"
                            title="Add Stock"
                          >
                            ⬆ In
                          </button>
                          <button
                            onClick={() => openModal(product, "out")}
                            className="px-3 py-1.5 text-xs font-semibold bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                            title="Remove Stock"
                          >
                            ⬇ Out
                          </button>
                          <button
                            onClick={() => navigate(`/stock/activity/${product._id}`)}
                            className="px-3 py-1.5 text-xs font-semibold bg-purple-100 text-purple-700 rounded hover:bg-purple-200 transition-colors"
                            title="View Activity"
                          >
                            📋
                          </button>
                          <button
                            onClick={() => toggleMovements(product)}
                            className="px-3 py-1.5 text-xs font-semibold bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                            title="View History"
                          >
                            📊
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Stock Movements History */}
      {showMovements && selectedProductForMovements && (
        <div className="card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-700 text-sm">
              Stock Movement History - {selectedProductForMovements.name}
            </h3>
            <button
              onClick={() => setShowMovements(false)}
              className="text-slate-400 hover:text-slate-600 text-lg"
            >
              ✕
            </button>
          </div>

          {movementLoading ? (
            <div className="text-center text-slate-500 py-4">
              Loading movements...
            </div>
          ) : movements.length === 0 ? (
            <div className="text-center text-slate-500 py-4">
              No stock movements for this product
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-3 py-2 font-semibold text-slate-700">
                      Date
                    </th>
                    <th className="text-left px-3 py-2 font-semibold text-slate-700">
                      Doc No.
                    </th>
                    <th className="text-left px-3 py-2 font-semibold text-slate-700">
                      Type
                    </th>
                    <th className="text-left px-3 py-2 font-semibold text-slate-700">
                      Reason
                    </th>
                    <th className="text-right px-3 py-2 font-semibold text-slate-700">
                      Qty
                    </th>
                    <th className="text-right px-3 py-2 font-semibold text-slate-700">
                      Before
                    </th>
                    <th className="text-right px-3 py-2 font-semibold text-slate-700">
                      After
                    </th>
                    <th className="text-left px-3 py-2 font-semibold text-slate-700">
                      Notes
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {movements.map((m) => (
                    <tr key={m._id} className="hover:bg-slate-50">
                      <td className="px-3 py-2">
                        {new Date(m.date || m.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "2-digit",
                        })}
                      </td>
                      <td className="px-3 py-2 font-mono text-xs font-semibold text-slate-700">
                        {m.doc || "-"}
                      </td>
                      <td className="px-3 py-2">
                        <span
                          className={`inline-block px-2 py-0.5 rounded font-semibold text-xs ${
                            m.type === "in"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {m.type === "in" ? "⬆ IN" : "⬇ OUT"}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <span className={`px-2 py-0.5 rounded text-xs font-semibold ${getReasonColor(m.reason)}`}>
                          {getReasonLabel(m.reason)}
                        </span>
                      </td>
                      <td className="px-3 py-2 text-right font-semibold">
                        {m.quantity}
                      </td>
                      <td className="px-3 py-2 text-right text-slate-600">
                        {m.balanceBefore}
                      </td>
                      <td className="px-3 py-2 text-right font-semibold text-slate-700">
                        {m.balanceAfter}
                      </td>
                      <td className="px-3 py-2 text-slate-500 text-xs">
                        {m.notes || m.referenceNumber || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Modal for Stock In/Out */}
      {modalOpen && selectedProductForModal && (
        <Modal
          open={modalOpen}
          title={`${
            modalType === "in" ? "Add Stock In" : "Remove Stock Out"
          } - ${selectedProductForModal.name}`}
          onClose={closeModal}
        >
          <div className="space-y-4">
            <div>
              <label className="label">Current Stock</label>
              <div className="text-2xl font-bold text-slate-900">
                {selectedProductForModal.stock} {selectedProductForModal.unit}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Date *</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) =>
                    setForm({ ...form, date: e.target.value })
                  }
                  className="input w-full"
                />
              </div>

              <div>
                <label className="label">Document No. *</label>
                <input
                  type="text"
                  placeholder="e.g., PO-001, INV-123"
                  value={form.doc}
                  onChange={(e) =>
                    setForm({ ...form, doc: e.target.value })
                  }
                  className="input w-full"
                />
              </div>
            </div>

            <div>
              <label className="label">Quantity *</label>
              <input
                type="number"
                min="1"
                value={form.quantity}
                onChange={(e) =>
                  setForm({ ...form, quantity: e.target.value })
                }
                placeholder="Enter quantity"
                className="input w-full"
              />
            </div>

            <div>
              <label className="label">Notes (Optional)</label>
              <textarea
                value={form.notes}
                onChange={(e) =>
                  setForm({ ...form, notes: e.target.value })
                }
                placeholder="Add notes for this transaction..."
                rows="3"
                className="input w-full"
              />
            </div>

            {modalType === "out" && form.quantity && (
              <div className="bg-blue-50 border border-blue-200 rounded p-3 text-sm">
                <p className="text-blue-900">
                  Stock will be reduced from{" "}
                  <span className="font-semibold">
                    {selectedProductForModal.stock}
                  </span>{" "}
                  to{" "}
                  <span className="font-semibold">
                    {selectedProductForModal.stock -
                      Number(form.quantity || 0)}
                  </span>
                </p>
              </div>
            )}

            {modalType === "in" && form.quantity && (
              <div className="bg-green-50 border border-green-200 rounded p-3 text-sm">
                <p className="text-green-900">
                  Stock will be increased from{" "}
                  <span className="font-semibold">
                    {selectedProductForModal.stock}
                  </span>{" "}
                  to{" "}
                  <span className="font-semibold">
                    {selectedProductForModal.stock +
                      Number(form.quantity || 0)}
                  </span>
                </p>
              </div>
            )}

            <div className="flex gap-3 justify-end pt-4">
              <button onClick={closeModal} className="btn-secondary">
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="btn-primary"
              >
                {saving ? "Processing..." : "Confirm"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
