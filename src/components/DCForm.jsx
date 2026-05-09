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

export default function DCForm({
  initialData,
  onSubmit,
  submitLabel = "Save",
}) {
  const [form, setForm] = useState({
    customerId: initialData?.customerId || null,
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

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setShowCustomerDrop(false);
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

  const selectCustomer = (customer) => {
    setForm((prev) => ({
      ...prev,
      customerId: customer._id,
      customerName: customer.name,
      customerPhone: customer.phone || prev.customerPhone,
      customerAddress: customer.address
        ? `${customer.address}${customer.city ? `, ${customer.city}` : ""}`
        : prev.customerAddress,
    }));

    setCustomerSearch(customer.name);
    setShowCustomerDrop(false);
  };

  const filteredCustomers = customers.filter((customer) =>
    customer.name
      .toLowerCase()
      .includes(customerSearch.toLowerCase())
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

    if (!form.customerName.trim()) {
      e.customerName = "Customer name is required";
    } else {
      // Check if the selected customer exists in DB
      const customerExists = customers.some(
        (c) => c.name.toLowerCase() === form.customerName.toLowerCase()
      );
      if (!customerExists) {
        e.customerName = "Customer must be selected from the list";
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

    // Check if all items exist in the products DB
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
      await onSubmit({
        ...form,
        items: form.items.map((item) => ({
          ...item,
          qty: Number(item.qty),
          rate:
            item.rate !== ""
              ? Number(item.rate)
              : 0,
          discount:
            Number(item.discount) || 0,
          code: item.code || "",
        })),
      });
    } finally {
      setLoading(false);
    }
  };

  const itemTotals = form.items.map((item) => {
    const subtotal =
      (Number(item.qty) || 0) *
      (Number(item.rate) || 0);

    const discount =
      (subtotal *
        (Number(item.discount) || 0)) /
      100;

    return {
      subtotal,
      discount,
      total: subtotal - discount,
    };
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
      {/* Customer Section */}
      <div className="card p-5 space-y-4">
        <h3 className="font-semibold text-slate-700 text-sm flex items-center gap-2">
          <span>👤</span>
          Customer Details
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Customer Name */}
          <div
            ref={dropRef}
            className="relative"
          >
            <label className="label">
              Customer Name *
            </label>

            <input
              className={`input ${
                errors.customerName
                  ? "border-red-400 ring-1 ring-red-400"
                  : ""
              }`}
              placeholder="Type to search or enter name…"
              value={
                customerSearch ||
                form.customerName
              }
              onChange={(e) => {
                setCustomerSearch(
                  e.target.value
                );

                setField(
                  "customerName",
                  e.target.value
                );

                setShowCustomerDrop(true);
              }}
              onFocus={() =>
                setShowCustomerDrop(true)
              }
            />

            {errors.customerName && (
              <p className="text-red-500 text-xs mt-1">
                {errors.customerName}
              </p>
            )}

            {showCustomerDrop &&
              filteredCustomers.length >
                0 && (
                <div className="absolute z-20 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                  {filteredCustomers.map(
                    (customer) => (
                      <button
                        key={customer._id}
                        type="button"
                        onClick={() =>
                          selectCustomer(
                            customer
                          )
                        }
                        className="w-full text-left px-3 py-2 hover:bg-slate-50 transition-colors"
                      >
                        <div className="text-sm font-medium text-slate-800">
                          {customer.name}
                        </div>

                        {customer.phone && (
                          <div className="text-xs text-slate-400 font-mono">
                            {customer.phone}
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
              value={form.customerPhone}
              onChange={(e) =>
                setField(
                  "customerPhone",
                  e.target.value
                )
              }
            />
          </div>

          <div className="md:col-span-2">
            <label className="label">
              Address
            </label>

            <input
              className="input"
              placeholder="Customer address…"
              value={form.customerAddress}
              onChange={(e) =>
                setField(
                  "customerAddress",
                  e.target.value
                )
              }
            />
          </div>
        </div>
      </div>

      {/* Challan Info */}
      <div className="card p-5 space-y-4">
        <h3 className="font-semibold text-slate-700 text-sm flex items-center gap-2">
          <span>📋</span>
          Challan Details
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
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
            <label className="label">
              Delivery Date
            </label>

            <input
              type="date"
              className="input"
              value={
                form.deliveryDate?.slice(
                  0,
                  10
                ) || ""
              }
              onChange={(e) =>
                setField(
                  "deliveryDate",
                  e.target.value
                )
              }
            />
          </div>

          <div>
            <label className="label">
              Vehicle No.
            </label>

            <input
              className="input"
              placeholder="ABC-1234"
              value={form.vehicleNumber}
              onChange={(e) =>
                setField(
                  "vehicleNumber",
                  e.target.value
                )
              }
            />
          </div>

          <div>
            <label className="label">
              Driver Name
            </label>

            <input
              className="input"
              placeholder="Driver's name"
              value={form.driverName}
              onChange={(e) =>
                setField(
                  "driverName",
                  e.target.value
                )
              }
            />
          </div>

          <div>
            <label className="label">
              Status
            </label>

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
              <option value="invoice">
                Invoice
              </option>
              <option value="delivered">
                Delivered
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
          <div className="col-span-1 text-right">Disc</div>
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
              <div className="col-span-12 md:col-span-2 relative">
                <ItemNameInput
                  itemIndex={i}
                  code={item.code}
                  value={item.name}
                  products={products}
                  onChange={(value) =>
                    updateItem(
                      i,
                      "name",
                      value
                    )
                  }
                  onCodeChange={(code) =>
                    updateItem(
                      i,
                      "code",
                      code
                    )
                  }
                  onSelect={(product) =>
                    selectProduct(
                      i,
                      product
                    )
                  }
                />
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

              <div className="hidden md:flex md:col-span-1 bg-green-50 rounded px-1 py-1 justify-end">
                <span className="text-xs font-mono text-green-700">
                  {itemDiscount.toFixed(2)}
                </span>
              </div>

              <div className="hidden md:flex md:col-span-1 bg-blue-50 rounded px-1 py-1 justify-end">
                <span className="text-xs font-mono font-semibold text-blue-700">
                  {itemNet.toFixed(2)}
                </span>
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
                      className="input text-xs text-center w-full"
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

                  <div>
                    <label className="text-xs text-slate-500">
                      Rate
                    </label>

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="input text-xs text-right w-full"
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
                      Disc %
                    </label>

                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      className="input text-xs text-right w-full"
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
                  <div className="bg-green-50 rounded px-2 py-2">
                    <label className="text-xs text-slate-500">
                      Discount
                    </label>

                    <p className="text-xs font-mono text-green-700">
                      PKR{" "}
                      {itemDiscount.toFixed(
                        2
                      )}
                    </p>
                  </div>

                  <div className="bg-blue-50 rounded px-2 py-2">
                    <label className="text-xs text-slate-500">
                      Net
                    </label>

                    <p className="text-xs font-mono font-semibold text-blue-700">
                      PKR{" "}
                      {itemNet.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="col-span-1 md:col-span-4 flex justify-end items-center">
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
            </div>
          );
        })}

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={addItem}
            className="btn-secondary text-xs"
          >
            ＋ Add Item
          </button>

          {totalAmount > 0 && (
            <div className="space-y-2">
              <div className="text-xs text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg">
                Subtotal:{" "}
                <span className="text-slate-700 font-mono">
                  PKR{" "}
                  {(
                    totalAmount +
                    totalDiscount
                  ).toFixed(2)}
                </span>
              </div>

              {totalDiscount > 0 && (
                <div className="text-xs text-green-600 bg-green-50 px-3 py-1.5 rounded-lg">
                  Total Discount:{" "}
                  <span className="font-mono">
                    -PKR{" "}
                    {totalDiscount.toFixed(
                      2
                    )}
                  </span>
                </div>
              )}

              <div className="text-sm font-semibold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg">
                Total:{" "}
                <span className="text-blue-600 font-mono">
                  PKR{" "}
                  {totalAmount.toFixed(2)}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Notes */}
      <div className="card p-5">
        <label className="label">
          Notes / Instructions
        </label>

        <textarea
          className="input resize-none"
          rows={3}
          placeholder="Any special instructions or notes for this challan…"
          value={form.notes}
          onChange={(e) =>
            setField(
              "notes",
              e.target.value
            )
          }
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
          {loading
            ? "Saving…"
            : submitLabel}
        </button>
      </div>
    </div>
  );
}

// Item Name Input Component - supports search by code or name
function ItemNameInput({
  itemIndex,
  code,
  value,
  products,
  onChange,
  onCodeChange,
  onSelect,
}) {
  const [show, setShow] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (
        ref.current &&
        !ref.current.contains(e.target)
      ) {
        setShow(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handler
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handler
      );
    };
  }, []);

  const filtered = products
    .filter((product) =>
      product.name
        .toLowerCase()
        .includes(value.toLowerCase()) ||
      product.code
        .toLowerCase()
        .includes(value.toLowerCase())
    )
    .slice(0, 8);

  return (
    <div ref={ref} className="relative">
      <input
        className="input text-xs w-full"
        placeholder="Search by name or code…"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setShow(true);
        }}
        onFocus={() => setShow(true)}
      />

      {show && filtered.length > 0 && (
        <div className="absolute z-20 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg max-h-44 overflow-y-auto">
          {filtered.map((product) => (
            <button
              key={product._id}
              type="button"
              onMouseDown={() => {
                onSelect(product);
                setShow(false);
              }}
              className="w-full text-left px-3 py-2 hover:bg-slate-50 transition-colors border-b last:border-b-0"
            >
              <div className="text-xs font-medium text-slate-800">
                {product.code && (
                  <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs mr-2">
                    {product.code}
                  </span>
                )}
                {product.name}
              </div>

              <div className="text-xs text-slate-400">
                {product.unit}{" "}
                {product.rate
                  ? `· PKR ${product.rate}`
                  : ""}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}