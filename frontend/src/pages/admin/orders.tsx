import React, { useState, useEffect } from "react";
import { Search, Eye, ChevronDown } from "lucide-react";
import api from "../../api/axios";
import OrderDetailModal from "../../components/admin/order-detail-modal";

const ADMIN_STATUS_OPTIONS = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await api.get("/orders/admin/all");
      let data = [];
      if (Array.isArray(response.data)) {
        data = response.data;
      } else if (response.data && Array.isArray(response.data.data)) {
        data = response.data.data;
      }
      setOrders(data);
    } catch (error) {
      console.error("Gagal ambil orders:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case "delivered":
        return "bg-green-100 text-green-700 border-green-200";
      case "shipped":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "processing":
        return "bg-indigo-100 text-indigo-700 border-indigo-200";
      case "cancelled":
        return "bg-red-100 text-red-700 border-red-200";
      default:
        return "bg-yellow-50 text-yellow-700 border-yellow-200";
    }
  };

  const formatRupiah = (num) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num);

  const handleStatusChange = async (orderId, newStatus) => {
    const statusValue = newStatus.toLowerCase();
    if (
      statusValue === "cancelled" &&
      !window.confirm("Are you sure you want to CANCEL this order?")
    ) {
      return;
    }

    try {
      await api.patch(`/orders/admin/${orderId}/status`, {
        status: statusValue,
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: statusValue } : o))
      );
      alert(`Order #${orderId} updated!`);
    } catch (error) {
      alert("Failed to update status.");
    }
  };

  const filteredOrders = Array.isArray(orders)
    ? orders.filter(
        (order) =>
          (order.id?.toString() || "").includes(searchTerm) ||
          (order.user?.name || "")
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
      )
    : [];

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">
            Orders Management
          </h2>
          <p className="text-gray-500 text-sm">
            Track and manage customer orders
          </p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-200 mb-6 flex items-center justify-between">
        <div className="relative w-72">
          <input
            type="text"
            placeholder="Search ID or Customer Name"
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#DB2777] transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-3 top-3 text-gray-400" size={18} />
        </div>

        <div className="text-sm text-gray-500 font-medium">
          Total:{" "}
          <span className="font-bold text-gray-900">
            {filteredOrders.length}
          </span>{" "}
          orders
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full table-fixed">
          <thead className="bg-gray-50 border-b border-gray-100 text-gray-500 uppercase text-xs font-bold tracking-wider">
            <tr>
              <th className="px-4 py-4 text-center w-[8%]">ID</th>
              <th className="px-4 py-4 text-left w-[15%]">Customer</th>
              <th className="px-4 py-4 text-center w-[11%]">Date</th>
              <th className="px-4 py-4 text-center w-[11%]">Total</th>
              <th className="px-4 py-4 text-center w-[15%]">Status</th>
              <th className="px-4 py-4 text-center w-[15%]">Detail</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan="6" className="text-center py-12 text-gray-400">
                  Loading orders...
                </td>
              </tr>
            ) : filteredOrders.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center py-12 text-gray-400">
                  No orders found.
                </td>
              </tr>
            ) : (
              filteredOrders.map((order) => (
                <tr
                  key={order.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-4 py-4 text-center font-bold text-[#DB2777] truncate">
                    #{order.id}
                  </td>

                  <td className="px-4 py-4 text-left">
                    <div className="font-medium text-gray-900 truncate">
                      {order.user?.name || "Guest"}
                    </div>
                    <div className="text-xs text-gray-400 truncate">
                      {order.user?.email}
                    </div>
                  </td>

                  <td className="px-4 py-4 text-center text-sm text-gray-500 truncate">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>

                  <td className="px-4 py-4 text-center font-bold text-gray-900 text-sm truncate">
                    {formatRupiah(order.totalPrice)}
                  </td>

                  <td className="px-4 py-4 text-center">
                    <div className="inline-block w-[130px]">
                      {order.status === "cancelled" ? (
                        <span
                          className={`block w-full px-3 py-1.5 rounded-lg text-xs font-bold border text-center ${getStatusColor(
                            "cancelled"
                          )}`}
                        >
                          Cancelled
                        </span>
                      ) : (
                        <div className="relative">
                          <select
                            value={
                              order.status.charAt(0).toUpperCase() +
                              order.status.slice(1)
                            }
                            onChange={(e) =>
                              handleStatusChange(order.id, e.target.value)
                            }
                            className={`w-full text-center block appearance-none px-3 py-1.5 pr-8 rounded-lg text-xs font-bold border cursor-pointer 
                        ${getStatusColor(order.status)}`}
                          >
                            {ADMIN_STATUS_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>

                          <ChevronDown
                            size={14}
                            className="absolute right-2 top-2 text-gray-500 pointer-events-none"
                          />
                        </div>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-4 text-center">
                    <button
                      onClick={() => setSelectedOrderId(order.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-gray-500 bg-gray-50 hover:bg-[#DB2777] hover:text-white rounded-lg transition-all border"
                    >
                      <Eye size={14} /> Show Details
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selectedOrderId && (
        <OrderDetailModal
          orderId={selectedOrderId}
          onClose={() => setSelectedOrderId(null)}
          formatRupiah={formatRupiah}
        />
      )}
    </div>
  );
};

export default AdminOrders;
