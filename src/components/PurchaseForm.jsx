import { useState, useEffect, useRef } from "react";
import api from "../api";

const emptyItem = () => ({
  productId: null,
  code: "",
  name: "",
  description: "",
  unit: "Nos",
  qty: 1,
  rate: "",
  discount: 0,
});

export default function PurchaseForm({
  initialData,
  onSubmit,
  submitLabel = "Save",
}) {
  const [form, setForm] = useState({
    vendorId: initialData?.vendorId || null,
    vendorName: "",
    vendorPhone: "",
    date: new Date().toISOString().slice(0, 10),
    notes: "",
    status: "pending",
    items: [emptyItem()],
    totalAmount: 0,
    ...initialData,
  });

  const [vendors, setVendors] = useState([]);
  const [products, setProducts] = useState([]);
  const [vendorSearch, setVendorSearch] = useState("");
  const [showVendorDrop, setShowVendorDrop] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const dropRef = useRef(null);

  useEffect(() => {
    api.get("/vendors").then((r) => setVendors(r.data));
    api.get("/products").then((r) => setProducts(r.data));
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setShowVendorDrop(false);
      }
    };

    document.addEventListener("mousedown", handler);

    return () => {
      document.removeEventListener("mousedown", handler);
    };
  }, []);

  const setField = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [key]: undefined,
    }));
  };

  const selectVendor = (vendor) => {
    setForm((prev) => ({
      ...prev,
      vendorId: vendor._id,
      vendorName: vendor.name,
      vendorPhone: vendor.phone || prev.vendorPhone,
    }));

    setVendorSearch(vendor.name);
    setShowVendorDrop(false);
  };

  const filteredVendors = vendors.filter((vendor) =>
    vendor.name
      .toLowerCase()
      .includes(vendorSearch.toLowerCase())
  );

  const updateItem = (index, key, value) => {
    const items = [...form.items];

    items[index] = {
      ...items[index],
      [key]: value,
    };

    setField("items", items);
  };

  const selectProduct = (index, product) => {
    const items = [...form.items];

    items[index] = {
      ...items[index],
      productId: product._id,
      code: product.code || "",
      name: product.name,
      description: product.description || "",
      unit: product.unit || "Nos",
      rate: product.rate || "",
    };

    setField("items", items);
  };

  const addItem = () => {
    setField("items", [...form.items, emptyItem()]);
  };

  const removeItem = (index) => {
    if (form.items.length === 1) return;

    setField(
      "items",
      form.items.filter((_, idx) => idx !== index)
    );
  };

  const validate = () => {
    const e = {};

    if (!form.vendorName.trim()) {
      e.vendorName = "Vendor name is required";
    } else {
      const vendorExists = vendors.some(
        (v) => v.name.toLowerCase() === form.vendorName.toLowerCase()
      );
      if (!vendorExists) {
        e.vendorName = "Vendor must be selected from the list";
      }
    }

    if (!form.date) {
      e.date = "Date is required";
    }

    if (form.items.length === 0) {
      e.items = "At least one item is required";
    }

    if (
      form.items.some((item) => !item.name.trim())
    ) {
      e.items = "All items must have a name";
    }

    if (
      form.items.some((item) => {
        const productExists = products.some(
          (p) => p.name.toLowerCase() === item.name.toLowerCase() || p.code.toLowerCase() === item.code.toLowerCase()
        );
        return !productExists && (item.name.trim() || item.code.trim());
      })
    ) {
      e.items = "All items must be selected from the products list";
    }

    // Check that productId is actually set for all items (user must click to select from dropdown)
    if (
      form.items.some((item) => !item.productId)
    ) {
      e.items = "All items must have a product selected from dropdown - click to select";
    }

    if (
      form.items.some(
        (item) => !item.qty || item.qty < 1
      )
    ) {
      e.items = "All items need a valid qty";
    }

    setErrors(e);

    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setLoading(true);

    try {
      const totalAmount = form.items.reduce((sum, item) => {
        const subtotal = (Number(item.qty) || 0) * (Number(item.rate) || 0);
        const discount = (subtotal * (Number(item.discount) || 0)) / 100;
        return sum + (subtotal - discount);
      }, 0);

      await onSubmit({
        ...form,
        totalAmount,
        items: form.items.map((item) => ({
          ...item,
          qty: Number(item.qty),
          rate: item.rate !== "" ? Number(item.rate) : 0,
          discount: Number(item.discount) || 0,
          code: item.code || "",
          amount: (Number(item.qty) || 0) * (Number(item.rate) || 0),
        })),
      });
    } finally {
      setLoading(false);
    }
  };

  const itemTotals = form.items.map((item) => {
    const subtotal = (Number(item.qty) || 0) * (Number(item.rate) || 0);
    const discount = (subtotal * (Number(item.discount) || 0)) / 100;
    return { subtotal, discount, total: subtotal - discount };
  });

  const totalAmount = itemTotals.reduce(
    (sum, item) => sum + item.total,
    0
  );

  const totalDiscount = itemTotals.reduce(
    (sum, item) => sum + item.discount,
    0
  );

  return (
    <div className="space-y-5">
      {/* Vendor Section */}
      <div className="card p-5 space-y-4">
        <h3 className="font-semibold text-slate-700 text-sm flex items-center gap-2">
          <span>🏭</span>
          Vendor Details
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Vendor Name */}
          <div
            ref={dropRef}
            className="relative"
          >
            <label className="label">
              Vendor Name *
            </label>

            <input
              className={`input ${
                errors.vendorName
                  ? "border-red-400 ring-1 ring-red-400"
                  : ""
              }`}
              placeholder="Type to search or enter name…"
              value={
                vendorSearch ||
                form.vendorName
              }
              onChange={(e) => {
                setVendorSearch(
                  e.target.value
                );

                setField(
                  "vendorName",
                  e.target.value
                );

                setShowVendorDrop(true);
              }}
              onFocus={() =>
                setShowVendorDrop(true)
              }
            />

            {errors.vendorName && (
              <p className="text-red-500 text-xs mt-1">
                {errors.vendorName}
              </p>
            )}

            {showVendorDrop &&
              filteredVendors.length >
                0 && (
                <div className="absolute z-20 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                  {filteredVendors.map(
                    (vendor) => (
                      <button
                        key={vendor._id}
                        type="button"
                        onClick={() =>
                          selectVendor(
                            vendor
                          )
                        }
                        className="w-full text-left px-3 py-2 hover:bg-slate-50 transition-colors"
                      >
                        <div className="text-sm font-medium text-slate-800">
                          {vendor.name}
                        </div>

                        {vendor.phone && (
                          <div className="text-xs text-slate-400 font-mono">
                            {vendor.phone}
                          </div>
                        )}
                      </button>
                    )
                  )}
                </div>
              )}
          </div>

          <div>
            <label className="label">
              Phone
            </label>

            <input
              className="input"
              placeholder="+92 XXXXX XXXXX"
              value={form.vendorPhone}
              onChange={(e) =>
                setField(
                  "vendorPhone",
                  e.target.value
                )
              }
            />
          </div>
        </div>
      </div>

      {/* Purchase Info */}
      <div className="card p-5 space-y-4">
        <h3 className="font-semibold text-slate-700 text-sm flex items-center gap-2">
          <span>📋</span>
          Purchase Details
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <label className="label">Date *</label>
            <input
              type="date"
              className={`input ${errors.date ? "border-red-400 ring-1 ring-red-400" : ""}`}
              value={
                form.date?.slice(0, 10) ||
                ""
              }
              onChange={(e) =>
                setField(
                  "date",
                  e.target.value
                )
              }
            />
            {errors.date && (
              <p className="text-red-500 text-xs mt-1">{errors.date}</p>
            )}
          </div>

          <div>
            <label className="label">Status</label>
            <select
              className="input"
              value={form.status}
              onChange={(e) =>
                setField(
                  "status",
                  e.target.value
                )
              }
            >
              <option value="pending">
                Pending
              </option>
              <option value="received">
                Received
              </option>
              <option value="cancelled">
                Cancelled
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="card p-5 space-y-3">
        <h3 className="font-semibold text-slate-700 text-sm flex items-center gap-2">
          <span>📦</span>
          Items
        </h3>

        {errors.items && (
          <p className="text-red-500 text-xs bg-red-50 border border-red-200 rounded px-3 py-2">
            ⚠ {errors.items}
          </p>
        )}

        {/* Header */}
        <div className="hidden md:grid grid-cols-12 gap-1 px-2 text-xs font-semibold text-slate-400 uppercase tracking-wide bg-slate-100 rounded py-2">
          <div className="col-span-1">Code</div>
          <div className="col-span-2">Item Name</div>
          <div className="col-span-1">Unit</div>
          <div className="col-span-1 text-center">Qty</div>
          <div className="col-span-1 text-right">Rate</div>
          <div className="col-span-1 text-right">Disc %</div>
          <div className="col-span-1 text-right">Net</div>
          <div className="col-span-3"></div>
        </div>

        {form.items.map((item, i) => {
          const itemSubtotal =
            (Number(item.qty) || 0) *
            (Number(item.rate) || 0);

          const itemDiscount =
            (itemSubtotal *
              (Number(item.discount) ||
                0)) /
            100;

          const itemNet =
            itemSubtotal - itemDiscount;

          return (
            <div
              key={i}
              className="grid grid-cols-12 gap-1 items-center p-2 rounded-lg hover:bg-slate-50 transition-colors group"
            >
              {/* Item Code */}
              <div className="hidden md:block col-span-1">
                <input
                  type="text"
                  className="input text-xs bg-slate-100 cursor-not-allowed"
                  placeholder="Code"
                  value={item.code}
                  disabled
                />
              </div>

              {/* Item Name */}
              <div className="col-span-12 md:col-span-2">
                <div className="relative">
                  <input
                    type="text"
                    className={`input text-xs w-full ${item.name ? "bg-slate-50" : ""}`}
                    placeholder="Product name or code…"
                    value={item.name}
                    onChange={(e) =>
                      updateItem(i, "name", e.target.value)
                    }
                  />
                  {item.name && (
                    <div className="absolute z-20 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg max-h-32 overflow-y-auto">
                      {products
                        .filter(
                          (p) =>
                            p.name
                              .toLowerCase()
                              .includes(
                                item.name.toLowerCase()
                              ) ||
                            p.code
                              .toLowerCase()
                              .includes(
                                item.name.toLowerCase()
                              )
                        )
                        .slice(0, 5)
                        .map((product) => (
                          <button
                            key={product._id}
                            type="button"
                            onClick={() =>
                              selectProduct(
                                i,
                                product
                              )
                            }
                            className="w-full text-left px-3 py-2 hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0"
                          >
                            <div className="text-xs font-medium text-slate-800">
                              {product.name}
                            </div>
                            <div className="text-xs text-slate-400 font-mono">
                              {product.code}
                            </div>
                          </button>
                        ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="hidden md:block col-span-1">
                <select
                  className="input text-xs"
                  value={item.unit}
                  onChange={(e) =>
                    updateItem(
                      i,
                      "unit",
                      e.target.value
                    )
                  }
                >
                  {[
                    "Nos",
                    "Kg",
                    "L",
                    "m",
                    "Box",
                    "Bag",
                    "Pcs",
                    "Set",
                  ].map((unit) => (
                    <option key={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>

              <div className="hidden md:block col-span-1">
                <input
                  type="number"
                  min="1"
                  className="input text-xs text-center"
                  value={item.qty}
                  onChange={(e) =>
                    updateItem(
                      i,
                      "qty",
                      e.target.value
                    )
                  }
                />
              </div>

              <div className="hidden md:block col-span-1">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="input text-xs text-right"
                  placeholder="0.00"
                  value={item.rate}
                  onChange={(e) =>
                    updateItem(
                      i,
                      "rate",
                      e.target.value
                    )
                  }
                />
              </div>

              <div className="hidden md:block col-span-1">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  className="input text-xs text-right"
                  placeholder="0.00"
                  value={item.discount}
                  onChange={(e) =>
                    updateItem(
                      i,
                      "discount",
                      e.target.value
                    )
                  }
                />
              </div>

              <div className="hidden md:flex md:col-span-1 bg-green-50 rounded px-2 py-1 justify-end">
                <span className="text-xs font-mono font-semibold text-green-700">
                  PKR {itemNet.toFixed(2)}
                </span>
              </div>

              {/* Actions */}
              <div className="col-span-12 md:col-span-3 flex justify-end items-center">
                {form.items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem(i)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded transition-colors"
                    title="Remove item"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </button>
                )}
              </div>

              {/* Mobile */}
              <div className="md:hidden col-span-12 space-y-2 border-t pt-2">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-slate-500">
                      Unit
                    </label>
                    <select
                      className="input text-xs w-full"
                      value={item.unit}
                      onChange={(e) =>
                        updateItem(
                          i,
                          "unit",
                          e.target.value
                        )
                      }
                    >
                      {[
                        "Nos",
                        "Kg",
                        "L",
                        "m",
                        "Box",
                        "Bag",
                        "Pcs",
                        "Set",
                      ].map((unit) => (
                        <option key={unit}>
                          {unit}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-slate-500">
                      Qty
                    </label>
                    <input
                      type="number"
                      min="1"
                      className="input text-xs"
                      value={item.qty}
                      onChange={(e) =>
                        updateItem(
                          i,
                          "qty",
                          e.target.value
                        )
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-slate-500">
                      Rate (PKR)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      className="input text-xs"
                      placeholder="0.00"
                      value={item.rate}
                      onChange={(e) =>
                        updateItem(
                          i,
                          "rate",
                          e.target.value
                        )
                      }
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-500">
                      Discount %
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      className="input text-xs"
                      placeholder="0.00"
                      value={item.discount}
                      onChange={(e) =>
                        updateItem(
                          i,
                          "discount",
                          e.target.value
                        )
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-slate-500">
                      Discount Amount
                    </label>
                    <div className="bg-amber-50 rounded px-2 py-1.5 text-xs font-mono font-semibold text-amber-700">
                      PKR {itemDiscount.toFixed(2)}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-slate-500">
                      Net Amount
                    </label>
                    <div className="bg-green-50 rounded px-2 py-1.5 text-xs font-mono font-semibold text-green-700">
                      PKR {itemNet.toFixed(2)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        <button
          type="button"
          onClick={addItem}
          className="mt-3 btn-secondary text-sm"
        >
          + Add Item
        </button>
      </div>

      {/* Summary */}
      <div className="card p-5 space-y-3">
        <div className="space-y-2 border-b border-slate-200 pb-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600">Subtotal:</span>
            <span className="font-mono text-slate-800">
              PKR {(totalAmount + totalDiscount).toFixed(2)}
            </span>
          </div>
          {totalDiscount > 0 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Total Discount:</span>
              <span className="font-mono text-amber-600 font-semibold">
                - PKR {totalDiscount.toFixed(2)}
              </span>
            </div>
          )}
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-600 font-semibold">
            Final Amount:
          </span>
          <span className="text-2xl font-mono font-bold text-green-600">
            PKR {totalAmount.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Notes */}
      <div className="card p-5 space-y-4">
        <h3 className="font-semibold text-slate-700 text-sm flex items-center gap-2">
          <span>📝</span>
          Additional Notes
        </h3>

        <textarea
          className="input resize-none"
          rows={2}
          placeholder="Any notes for this purchase…"
          value={form.notes}
          onChange={(e) =>
            setField("notes", e.target.value)
          }
        />
      </div>

      {/* Submit */}
      <div className="flex gap-3 justify-end">
        <button
          type="button"
          className="btn-secondary"
          onClick={() => window.history.back()}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading}
          className="btn-primary"
        >
          {loading ? "Saving…" : submitLabel}
        </button>
      </div>
    </div>
  );
}
