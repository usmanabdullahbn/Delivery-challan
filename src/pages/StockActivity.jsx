import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";

export default function StockActivity() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 20;

  const fetchActivityData = async (pageNum = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get(
        `/stock/${productId}/activity?page=${pageNum}&limit=${limit}`
      );
      setProduct(data.product);
      setMovements(data.data);
      setTotal(data.total);
      setPage(pageNum);
    } catch (err) {
      alert("Error fetching activity: " + err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (productId) {
      fetchActivityData(1);
    }
  }, [productId]);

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

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-PK", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getTotalPages = () => Math.ceil(total / limit);

  if (loading && !product) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Loading activity...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-red-600">Product not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate("/stock")}
            className="flex items-center gap-2 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-gray-800 transition"
          >
            ← Back to Stock
          </button>
          <h1 className="text-3xl font-bold text-gray-800">Stock Activity</h1>
          <div></div>
        </div>

        {/* Product Info Card */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <p className="text-gray-600 text-sm">Product Name</p>
              <p className="text-xl font-semibold text-gray-800">{product.name}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Product Code</p>
              <p className="text-xl font-semibold text-gray-800">{product.code}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Current Stock</p>
              <p className="text-2xl font-bold text-blue-600">{product.stock}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Min Stock Level</p>
              <p className="text-xl font-semibold text-gray-800">{product.minStockLevel}</p>
            </div>
          </div>
        </div>

        {/* Activity List */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="px-6 py-4 bg-gray-100 border-b">
            <h2 className="text-lg font-semibold text-gray-800">
              Transaction History ({total} total)
            </h2>
          </div>

          {loading ? (
            <div className="p-8 text-center text-gray-600">Loading...</div>
          ) : movements.length === 0 ? (
            <div className="p-8 text-center text-gray-600">
              No transactions found for this product
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      Reason
                    </th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">
                      Quantity
                    </th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">
                      Balance Before
                    </th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-gray-700">
                      Balance After
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      Document / Reference
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                      Notes
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {movements.map((movement, index) => (
                    <tr
                      key={index}
                      className="border-b hover:bg-gray-50 transition"
                    >
                      <td className="px-6 py-4 text-sm text-gray-800 whitespace-nowrap">
                        {formatDate(movement.date || movement.createdAt)}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`px-3 py-1 rounded-full font-semibold text-white ${
                            movement.type === "in"
                              ? "bg-green-500"
                              : "bg-red-500"
                          }`}
                        >
                          {movement.type === "in" ? "IN" : "OUT"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-800">
                        {getReasonLabel(movement.reason)}
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-800 text-right">
                        {movement.quantity}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-800 text-right">
                        {movement.balanceBefore}
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-blue-600 text-right">
                        {movement.balanceAfter}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <div>
                          <p className="text-gray-800 font-semibold">
                            {movement.doc || "-"}
                          </p>
                          {movement.dcNumber && (
                            <>
                              <p className="text-gray-600 text-xs">
                                Challan: <span className="font-semibold">{movement.dcNumber}</span>
                              </p>
                              <p className="text-gray-600 text-xs">
                                Customer: <span className="font-semibold">{movement.customerName}</span>
                              </p>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 max-w-xs">
                        {movement.notes || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {getTotalPages() > 1 && (
            <div className="px-6 py-4 bg-gray-50 border-t flex items-center justify-center gap-2">
              <button
                onClick={() => fetchActivityData(page - 1)}
                disabled={page === 1}
                className="px-3 py-1 bg-gray-300 hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed rounded text-sm font-semibold text-gray-800 transition"
              >
                Previous
              </button>
              <span className="text-sm text-gray-700 font-semibold">
                Page {page} of {getTotalPages()}
              </span>
              <button
                onClick={() => fetchActivityData(page + 1)}
                disabled={page === getTotalPages()}
                className="px-3 py-1 bg-gray-300 hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed rounded text-sm font-semibold text-gray-800 transition"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
