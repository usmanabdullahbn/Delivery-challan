import { useEffect, useState } from "react";
import api from "../api";
import Modal from "../components/Modal";

const emptyForm = { name: "", phone: "", email: "", address: "", city: "", taxNumber: "", contactPerson: "", notes: "" };

export default function Vendors() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetch = async () => {
    setLoading(true);
    const params = search ? { search } : {};
    const { data } = await api.get("/vendors", { params });
    setVendors(data);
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

  const openEdit = (v) => {
    setEditing(v._id);
    setForm({ name: v.name, phone: v.phone || "", email: v.email || "", address: v.address || "", city: v.city || "", taxNumber: v.taxNumber || "", contactPerson: v.contactPerson || "", notes: v.notes || "" });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return alert("Vendor name is required");
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/vendors/${editing}`, form);
      } else {
        await api.post("/vendors", form);
      }
      setModalOpen(false);
      fetch();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Remove vendor "${name}"?`)) return;
    await api.delete(`/vendors/${id}`);
    fetch();
  };

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="fade-in space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Vendors</h1>
          <p className="text-sm text-slate-500 mt-0.5">{vendors.length} saved vendors</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <span>＋</span> Add Vendor
        </button>
      </div>

      <div className="card p-4">
        <input
          className="input"
          placeholder="Search by name, phone or contact person…"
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
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Contact Person</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Tax Number</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={6} className="text-center py-10 text-slate-400 text-sm">Loading…</td></tr>
            ) : vendors.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-10 text-slate-400 text-sm">No vendors yet.</td></tr>
            ) : (
              vendors.map((v) => (
                <tr key={v._id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-800">{v.name}</div>
                    {v.email && <div className="text-xs text-slate-400">{v.email}</div>}
                  </td>
                  <td className="px-4 py-3 text-slate-500 font-mono text-xs">{v.phone || "—"}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{v.city || "—"}</td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{v.contactPerson || "—"}</td>
                  <td className="px-4 py-3 text-slate-500 font-mono text-xs">{v.taxNumber || "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button onClick={() => openEdit(v)} className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-colors">✏</button>
                      <button onClick={() => handleDelete(v._id, v.name)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors">🗑</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Vendor" : "Add Vendor"} width="max-w-xl">
        <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Vendor Name *</label>
              <input className="input" placeholder="Vendor name" value={form.name} onChange={(e) => setField("name", e.target.value)} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input" placeholder="+92 XXXXX XXXXX" value={form.phone} onChange={(e) => setField("phone", e.target.value)} />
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
              <label className="label">Tax Number</label>
              <input className="input font-mono" placeholder="NTN/Tax ID" value={form.taxNumber} onChange={(e) => setField("taxNumber", e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className="label">Contact Person</label>
              <input className="input" placeholder="Name of contact person" value={form.contactPerson} onChange={(e) => setField("contactPerson", e.target.value)} />
            </div>
            <div className="col-span-2">
              <label className="label">Notes</label>
              <textarea className="input resize-none" rows={2} placeholder="Any notes…" value={form.notes} onChange={(e) => setField("notes", e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? "Saving…" : editing ? "Update Vendor" : "Add Vendor"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
