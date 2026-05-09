import { useEffect, useState } from "react";
import api from "../api";
import Modal from "../components/Modal";

const emptyForm = { name: "", phone: "", email: "", address: "", city: "", gstNumber: "", notes: "" };

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetch = async () => {
    setLoading(true);
    const params = search ? { search } : {};
    const { data } = await api.get("/customers", { params });
    setCustomers(data);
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

  const openEdit = (c) => {
    setEditing(c._id);
    setForm({ name: c.name, phone: c.phone || "", email: c.email || "", address: c.address || "", city: c.city || "", gstNumber: c.gstNumber || "", notes: c.notes || "" });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return alert("Name is required");
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/customers/${editing}`, form);
      } else {
        await api.post("/customers", form);
      }
      setModalOpen(false);
      fetch();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Remove customer "${name}"?`)) return;
    await api.delete(`/customers/${id}`);
    fetch();
  };

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="fade-in space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Customers</h1>
          <p className="text-sm text-slate-500 mt-0.5">{customers.length} saved customers</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <span>＋</span> Add Customer
        </button>
      </div>

      <div className="card p-4">
        <input
          className="input"
          placeholder="Search by name or phone…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Name</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Phone</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">City</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">GST</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={5} className="text-center py-10 text-slate-400 text-sm">Loading…</td></tr>
            ) : customers.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-10 text-slate-400 text-sm">No customers yet.</td></tr>
            ) : (
              customers.map((c) => (
                <tr key={c._id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-800">{c.name}</div>
                    {c.email && <div className="text-xs text-slate-400">{c.email}</div>}
                  </td>
                  <td className="px-4 py-3 text-slate-500 font-mono text-xs">{c.phone || "—"}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{c.city || "—"}</td>
                  <td className="px-4 py-3 text-slate-500 font-mono text-xs">{c.gstNumber || "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button onClick={() => openEdit(c)} className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-colors">✏</button>
                      <button onClick={() => handleDelete(c._id, c.name)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors">🗑</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Customer" : "Add Customer"} width="max-w-xl">
        <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Name *</label>
              <input className="input" placeholder="Customer name" value={form.name} onChange={(e) => setField("name", e.target.value)} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" placeholder="+91 XXXXX XXXXX" value={form.phone} onChange={(e) => setField("phone", e.target.value)} />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" placeholder="email@example.com" value={form.email} onChange={(e) => setField("email", e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className="label">Address</label>
              <input className="input" placeholder="Street address" value={form.address} onChange={(e) => setField("address", e.target.value)} />
            </div>
            <div>
              <label className="label">City</label>
              <input className="input" placeholder="City" value={form.city} onChange={(e) => setField("city", e.target.value)} />
            </div>
            <div>
              <label className="label">GST Number</label>
              <input className="input font-mono" placeholder="GST123456789" value={form.gstNumber} onChange={(e) => setField("gstNumber", e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className="label">Notes</label>
              <textarea className="input resize-none" rows={2} placeholder="Any notes…" value={form.notes} onChange={(e) => setField("notes", e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Saving…" : editing ? "Update Customer" : "Add Customer"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
