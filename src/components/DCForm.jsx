import { useState, useEffect, useRef } from "react";
import api from "../api";

const emptyItem = () => ({ name: "", description: "", unit: "Nos", qty: 1, rate: "" });

export default function DCForm({ initialData, onSubmit, submitLabel = "Save" }) {
  const [form, setForm] = useState({
    customerName: "",
    customerAddress: "",
    customerPhone: "",
    date: new Date().toISOString().slice(0, 10),
    deliveryDate: "",
    vehicleNumber: "",
    driverName: "",
    notes: "",
    status: "invoice",
    items: [emptyItem()],
    ...initialData,
  });

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerSearch, setCustomerSearch] = useState("");
  const [showCustomerDrop, setShowCustomerDrop] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const dropRef = useRef(null);

  useEffect(() => {
    api.get("/customers").then((r) => setCustomers(r.data));
    api.get("/products").then((r) => setProducts(r.data));
  }, []);

  // Click outside dropdown
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setShowCustomerDrop(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const setField = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const selectCustomer = (c) => {
    setForm((f) => ({
      ...f,
      customerName: c.name,
      customerPhone: c.phone || f.customerPhone,
      customerAddress: c.address
        ? `${c.address}${c.city ? ", " + c.city : ""}`
        : f.customerAddress,
    }));
    setCustomerSearch(c.name);
    setShowCustomerDrop(false);
  };

  const filteredCustomers = customers.filter((c) =>
    c.name.toLowerCase().includes(customerSearch.toLowerCase())
  );

  const updateItem = (i, key, value) => {
    const items = [...form.items];
    items[i] = { ...items[i], [key]: value };
    setField("items", items);
  };

  const selectProduct = (i, product) => {
    const items = [...form.items];
    items[i] = {
      ...items[i],
      name: product.name,
      description: product.description || "",
      unit: product.unit || "Nos",
      rate: product.rate || "",
      productId: product._id,
    };
    setField("items", items);
  };

  const addItem = () => setField("items", [...form.items, emptyItem()]);
  const removeItem = (i) => {
    if (form.items.length === 1) return;
    setField("items", form.items.filter((_, idx) => idx !== i));
  };

  const validate = () => {
    const e = {};
    if (!form.customerName.trim()) e.customerName = "Customer name is required";
    if (form.items.some((item) => !item.name.trim())) e.items = "All items must have a name";
    if (form.items.some((item) => !item.qty || item.qty < 1)) e.items = "All items need a valid qty";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await onSubmit({
        ...form,
        items: form.items.map((item) => ({
          ...item,
          qty: Number(item.qty),
          rate: item.rate !== "" ? Number(item.rate) : 0,
        })),
      });
    } finally {
      setLoading(false);
    }
  };

  const totalAmount = form.items.reduce(
    (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.rate) || 0),
    0
  );

  return (
    <div className="space-y-5">
      {/* Customer Section */}
      <div className="card p-5 space-y-4">
        <h3 className="font-semibold text-slate-700 text-sm flex items-center gap-2">
          <span>👤</span> Customer Details
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Customer Name with autocomplete */}
          <div ref={dropRef} className="relative">
            <label className="label">Customer Name *</label>
            <input
              className={`input ${errors.customerName ? "border-red-400 ring-1 ring-red-400" : ""}`}
              placeholder="Type to search or enter name…"
              value={customerSearch || form.customerName}
              onChange={(e) => {
                setCustomerSearch(e.target.value);
                setField("customerName", e.target.value);
                setShowCustomerDrop(true);
              }}
              onFocus={() => setShowCustomerDrop(true)}
            />
            {errors.customerName && (
              <p className="text-red-500 text-xs mt-1">{errors.customerName}</p>
            )}
            {showCustomerDrop && filteredCustomers.length > 0 && (
              <div className="absolute z-20 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                {filteredCustomers.map((c) => (
                  <button
                    key={c._id}
                    type="button"
                    onClick={() => selectCustomer(c)}
                    className="w-full text-left px-3 py-2 hover:bg-slate-50 transition-colors"
                  >
                    <div className="text-sm font-medium text-slate-800">{c.name}</div>
                    {c.phone && <div className="text-xs text-slate-400 font-mono">{c.phone}</div>}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="label">Phone</label>
            <input
              className="input"
              placeholder="+91 XXXXX XXXXX"
              value={form.customerPhone}
              onChange={(e) => setField("customerPhone", e.target.value)}
            />
          </div>

          <div className="md:col-span-2">
            <label className="label">Address</label>
            <input
              className="input"
              placeholder="Customer address…"
              value={form.customerAddress}
              onChange={(e) => setField("customerAddress", e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Challan Info */}
      <div className="card p-5 space-y-4">
        <h3 className="font-semibold text-slate-700 text-sm flex items-center gap-2">
          <span>📋</span> Challan Details
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="label">Date</label>
            <input
              type="date"
              className="input"
              value={form.date?.slice(0, 10) || ""}
              onChange={(e) => setField("date", e.target.value)}
            />
          </div>
          <div>
            <label className="label">Delivery Date</label>
            <input
              type="date"
              className="input"
              value={form.deliveryDate?.slice(0, 10) || ""}
              onChange={(e) => setField("deliveryDate", e.target.value)}
            />
          </div>
          <div>
            <label className="label">Vehicle No.</label>
            <input
              className="input"
              placeholder="MH01AB1234"
              value={form.vehicleNumber}
              onChange={(e) => setField("vehicleNumber", e.target.value)}
            />
          </div>
          <div>
            <label className="label">Driver Name</label>
            <input
              className="input"
              placeholder="Driver's name"
              value={form.driverName}
              onChange={(e) => setField("driverName", e.target.value)}
            />
          </div>
          <div>
            <label className="label">Status</label>
            <select
              className="input"
              value={form.status}
              onChange={(e) => setField("status", e.target.value)}
            >
              <option value="invoice">Invoice</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="card p-5 space-y-3">
        <h3 className="font-semibold text-slate-700 text-sm flex items-center gap-2">
          <span>📦</span> Items
        </h3>

        {errors.items && (
          <p className="text-red-500 text-xs bg-red-50 border border-red-200 rounded px-3 py-2">
            ⚠ {errors.items}
          </p>
        )}

        {/* Header */}
        <div className="hidden md:grid grid-cols-12 gap-2 px-2 text-xs font-semibold text-slate-400 uppercase tracking-wide">
          <div className="col-span-4">Item Name</div>
          <div className="col-span-3">Description</div>
          <div className="col-span-1">Unit</div>
          <div className="col-span-1 text-center">Qty</div>
          <div className="col-span-2 text-right">Rate (PKR)</div>
          <div className="col-span-1"></div>
        </div>

        {form.items.map((item, i) => (
          <div key={i} className="grid grid-cols-12 gap-2 items-start p-2 rounded-lg hover:bg-slate-50 transition-colors group">
            {/* Item Name with product autocomplete */}
            <div className="col-span-12 md:col-span-4 relative">
              <ItemNameInput
                value={item.name}
                products={products}
                onChange={(v) => updateItem(i, "name", v)}
                onSelect={(p) => selectProduct(i, p)}
              />
            </div>
            <div className="col-span-12 md:col-span-3">
              <input
                className="input text-xs"
                placeholder="Description (optional)"
                value={item.description}
                onChange={(e) => updateItem(i, "description", e.target.value)}
              />
            </div>
            <div className="col-span-4 md:col-span-1">
              <select
                className="input text-xs"
                value={item.unit}
                onChange={(e) => updateItem(i, "unit", e.target.value)}
              >
                {["Nos", "Kg", "L", "m", "Box", "Bag", "Pcs", "Set"].map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </div>
            <div className="col-span-4 md:col-span-1">
              <input
                type="number"
                min="1"
                className="input text-xs text-center"
                value={item.qty}
                onChange={(e) => updateItem(i, "qty", e.target.value)}
              />
            </div>
            <div className="col-span-3 md:col-span-2">
              <input
                type="number"
                min="0"
                step="0.01"
                className="input text-xs text-right"
                placeholder="0.00"
                value={item.rate}
                onChange={(e) => updateItem(i, "rate", e.target.value)}
              />
            </div>
            <div className="col-span-1 flex justify-end">
              <button
                type="button"
                onClick={() => removeItem(i)}
                disabled={form.items.length === 1}
                className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                ✕
              </button>
            </div>
          </div>
        ))}

        <div className="flex items-center justify-between pt-2">
          <button type="button" onClick={addItem} className="btn-secondary text-xs">
            ＋ Add Item
          </button>
          {totalAmount > 0 && (
            <div className="text-sm font-semibold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg">
              Total: <span className="text-blue-600 font-mono">PKR {totalAmount.toFixed(2)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Notes */}
      <div className="card p-5">
        <label className="label">Notes / Instructions</label>
        <textarea
          className="input resize-none"
          rows={3}
          placeholder="Any special instructions or notes for this challan…"
          value={form.notes}
          onChange={(e) => setField("notes", e.target.value)}
        />
      </div>

      {/* Submit */}
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading}
          className="btn-primary px-6 py-2.5 text-base"
        >
          {loading ? "Saving…" : submitLabel}
        </button>
      </div>
    </div>
  );
}

// Sub-component: Item name with product dropdown
function ItemNameInput({ value, products, onChange, onSelect }) {
  const [show, setShow] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setShow(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(value.toLowerCase())
  ).slice(0, 8);

  return (
    <div ref={ref} className="relative">
      <input
        className="input text-xs"
        placeholder="Item name…"
        value={value}
        onChange={(e) => { onChange(e.target.value); setShow(true); }}
        onFocus={() => setShow(true)}
      />
      {show && filtered.length > 0 && (
        <div className="absolute z-20 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg max-h-44 overflow-y-auto">
          {filtered.map((p) => (
            <button
              key={p._id}
              type="button"
              onMouseDown={() => { onSelect(p); setShow(false); }}
              className="w-full text-left px-3 py-2 hover:bg-slate-50 transition-colors"
            >
              <div className="text-xs font-medium text-slate-800">{p.name}</div>
              <div className="text-xs text-slate-400">
                {p.unit} {p.rate ? `· PKR ${p.rate}` : ""}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
