import { useEffect, useState } from "react";
import api from "../api";
import Modal from "../components/Modal";

const emptyForm = { name: "", description: "", unit: "Nos", rate: "", category: "General", code: "", minStockLevel: "10" };

const units = ["Nos", "Kg", "L", "m", "Box", "Bag", "Pcs", "Set", "Roll", "Sheet"];

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetch = async () => {
    setLoading(true);
    const params = search ? { search } : {};
    const { data } = await api.get("/products", { params });
    setProducts(data);
    setLoading(false);
  };

  useEffect(() => {
    const t = setTimeout(fetch, 300);
    return () => clearTimeout(t);
  }, [search]);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p._id);
    setForm({ name: p.name, description: p.description || "", unit: p.unit || "Nos", rate: p.rate || "", category: p.category || "General", code: p.code || "", minStockLevel: p.minStockLevel || "10" });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return alert("Product name is required");
    setSaving(true);
    try {
      const payload = { ...form, rate: form.rate !== "" ? Number(form.rate) : 0, minStockLevel: Number(form.minStockLevel) || 10 };
      if (editing) {
        await api.put(`/products/${editing}`, payload);
      } else {
        await api.post("/products", payload);
      }
      setModalOpen(false);
      fetch();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Remove product "${name}"?`)) return;
    await api.delete(`/products/${id}`);
    fetch();
  };

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="fade-in space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Products</h1>
          <p className="text-sm text-slate-500 mt-0.5">{products.length} saved products</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <span>＋</span> Add Product
        </button>
      </div>

      <div className="card p-4">
        <input
          className="input"
          placeholder="Search by name, code or category…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Product</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Code</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Category</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Unit</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Stock</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Min Level</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Rate</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={8} className="text-center py-10 text-slate-400 text-sm">Loading…</td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan={8} className="text-center py-10 text-slate-400 text-sm">No products yet.</td></tr>
            ) : (
              products.map((p) => (
                <tr key={p._id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-800">{p.name}</div>
                    {p.description && <div className="text-xs text-slate-400 mt-0.5">{p.description}</div>}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{p.code || "—"}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                      {p.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{p.unit}</td>
                  <td className="px-4 py-3 text-right font-semibold">
                    <span className={p.stock <= (p.minStockLevel || 10) ? "text-red-600 font-bold" : "text-green-600"}>{p.stock}</span>
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">
                    <span className="text-slate-700">{p.minStockLevel || 10}</span>
                  </td>
                  <td className="px-4 py-3 text-right text-slate-800 font-semibold font-mono text-xs">
                    {p.rate ? `PKR ${p.rate}` : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button onClick={() => openEdit(p)} className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-colors">✏</button>
                      <button onClick={() => handleDelete(p._id, p.name)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors">🗑</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Product" : "Add Product"} width="max-w-xl">
        <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Product Name *</label>
              <input className="input" placeholder="Product name" value={form.name} onChange={(e) => setField("name", e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className="label">Description</label>
              <input className="input" placeholder="Short description" value={form.description} onChange={(e) => setField("description", e.target.value)} />
            </div>
            <div>
              <label className="label">Code</label>
              <input className="input font-mono" placeholder="CODE-001" value={form.code} onChange={(e) => setField("code", e.target.value)} />
            </div>
            <div>
              <label className="label">Category</label>
              <input className="input" placeholder="General" value={form.category} onChange={(e) => setField("category", e.target.value)} />
            </div>
            <div>
              <label className="label">Unit</label>
              <select className="input" value={form.unit} onChange={(e) => setField("unit", e.target.value)}>
                {units.map((u) => <option key={u}>{u}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Default Rate (PKR)</label>
              <input className="input font-mono" type="number" min="0" step="0.01" placeholder="0.00" value={form.rate} onChange={(e) => setField("rate", e.target.value)} />
            </div>
            <div>
              <label className="label">Min Stock Level</label>
              <input className="input font-mono" type="number" min="1" placeholder="10" value={form.minStockLevel} onChange={(e) => setField("minStockLevel", e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Saving…" : editing ? "Update Product" : "Add Product"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
