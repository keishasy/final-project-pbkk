import React, { useState, useEffect } from "react";
import {
  Package,
  Calendar,
  ChevronDown,
  ChevronUp,
  Truck,
  RefreshCw,
  XCircle,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import api from "../api/axios";

const STATUS_OPTIONS = [
  "All",
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrders, setExpandedOrders] = useState({});
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("page", page.toString());
      params.append("limit", "5");
      if (statusFilter !== "All") {
        params.append("status", statusFilter.toLowerCase());
      }

      const response = await api.get(`/orders/me?${params.toString()}`);
      const responseData = response.data;

      const orderList = Array.isArray(responseData)
        ? responseData
        : responseData.data || [];

      const totalItems = responseData.total || 0;
      const calculatedPages = Math.ceil(totalItems / 5) || 1;

      setOrders(orderList);
      setTotalPages(calculatedPages);
      setExpandedOrders({});
    } catch (error) {
      console.error("Gagal ambil order:", error);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page, statusFilter]);

  const getImageUrl = (img) => {
    if (!img) return "https://placehold.co/100";
    if (img.startsWith("http")) return img;
    return `http://localhost:3000/uploads/products/${img}`;
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this pending order?"))
      return;
    try {
      await api.patch(`/orders/${orderId}/cancel`);
      alert("Order cancelled successfully.");
      fetchOrders();
    } catch (error) {
      alert(
        `Failed to cancel: ${error.response?.data?.message || "Server Error"}`
      );
    }
  };

  const handleMarkAsDelivered = async (orderId) => {
    if (!window.confirm("Mark this order as delivered?")) return;
    try {
      await api.patch(`/orders/${orderId}/delivered`);
      alert("Order successfully marked as delivered!");
      fetchOrders();
    } catch (error) {
      alert(
        `Failed to mark as delivered: ${
          error.response?.data?.message || "Server Error"
        }`
      );
    }
  };

  const toggleExpand = (orderId) => {
    setExpandedOrders((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  const getStatusColor = (status) => {
    const s = status ? status.toLowerCase() : "";
    switch (s) {
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "processing":
        return "bg-blue-100 text-blue-700";
      case "shipped":
        return "bg-purple-100 text-purple-700";
      case "delivered":
        return "bg-green-100 text-green-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const formatRupiah = (num) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 min-h-[500px] flex flex-col">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <Package className="text-[#DB2777]" /> Order History
        </h2>

        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto scrollbar-hide">
          {STATUS_OPTIONS.map((status) => (
            <button
              key={status}
              onClick={() => {
                setStatusFilter(status);
                setPage(1);
              }}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                statusFilter === status
                  ? "bg-[#DB2777] text-white shadow-md"
                  : "bg-gray-50 text-gray-600 hover:bg-gray-100"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-6 flex-1">
        {loading ? (
          <div className="text-center py-20 text-gray-500 animate-pulse">
            Loading orders...
          </div>
        ) : !Array.isArray(orders) || orders.length === 0 ? (
          <div className="text-center py-20 text-gray-500 bg-gray-50 rounded-xl mt-4">
            <Package size={48} className="mx-auto text-gray-300 mb-2" />
            <p>No orders found.</p>
          </div>
        ) : (
          orders.map((order) => {
            const items = order.items || [];
            const hasMoreItems = items.length > 1;
            const firstItem = items[0];
            const isExpanded = expandedOrders[order.id];

            if (!firstItem) return null;

            return (
              <div
                key={order.id}
                className="border border-gray-200 rounded-xl p-5 bg-white hover:border-pink-200 transition-colors"
              >
                <div className="flex justify-between items-start mb-4 border-b border-gray-50 pb-3">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-bold text-gray-900 text-lg">
                        {order.orderNumber || `Order #${order.id}`}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${getStatusColor(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <Calendar size={12} />
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm text-gray-500">Total Amount</p>
                    <p className="text-lg font-bold text-[#DB2777]">
                      {formatRupiah(order.totalPrice)}
                    </p>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 border border-gray-100">
                      <img
                        src={getImageUrl(firstItem.product?.images?.[0]?.url)}
                        alt={firstItem.product?.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1">
                      <p className="text-sm font-bold text-gray-900 line-clamp-1">
                        {firstItem.product?.name || "Product"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {firstItem.quantity} x{" "}
                        {formatRupiah(firstItem.unitPrice)}
                      </p>
                    </div>
                  </div>

                  {isExpanded &&
                    items.slice(1).map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-50 animate-in slide-in-from-top-2"
                      >
                        <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 border border-gray-100">
                          <img
                            src={getImageUrl(item.product?.images?.[0]?.url)}
                            alt={item.product?.name}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex-1">
                          <p className="text-sm font-bold text-gray-900 line-clamp-1">
                            {item.product?.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {item.quantity} x {formatRupiah(item.unitPrice)}
                          </p>
                        </div>
                      </div>
                    ))}

                  {hasMoreItems && (
                    <button
                      onClick={() => toggleExpand(order.id)}
                      className="mt-3 text-xs font-bold text-[#DB2777] flex items-center gap-1 hover:underline"
                    >
                      {isExpanded ? (
                        <>
                          Show Less <ChevronUp size={14} />
                        </>
                      ) : (
                        <>
                          + See {items.length - 1} more products{" "}
                          <ChevronDown size={14} />
                        </>
                      )}
                    </button>
                  )}
                </div>

                <div className="flex justify-end pt-3 border-t border-gray-50 gap-3">
                  {order.status === "pending" && (
                    <button
                      onClick={() => handleCancelOrder(order.id)}
                      className="px-4 py-2 text-sm font-bold text-red-600 border border-red-200 rounded-lg hover:bg-red-50 flex items-center gap-2"
                    >
                      <XCircle size={16} /> Cancel
                    </button>
                  )}

                  {order.status === "shipped" && (
                    <button
                      onClick={() => handleMarkAsDelivered(order.id)}
                      className="px-4 py-2 text-sm font-bold text-green-600 border border-green-200 rounded-lg bg-green-50 hover:bg-green-100 flex items-center gap-2 transition"
                    >
                      <CheckCircle size={16} /> Mark as Delivered
                    </button>
                  )}

                  {order.status === "processing" && (
                    <button className="px-4 py-2 text-sm font-bold text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2 cursor-default">
                      <Truck size={16} /> Track Order
                    </button>
                  )}

                  {["delivered", "cancelled"].includes(order.status) && (
                    <button className="px-4 py-2 text-sm font-bold text-[#DB2777] bg-pink-50 border border-pink-200 rounded-lg hover:bg-pink-100 flex items-center gap-2 cursor-pointer">
                      <RefreshCw size={16} /> Reorder
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {orders.length > 0 && (
        <div className="flex justify-center items-center gap-4 mt-8 pt-4 border-t border-gray-100">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 rounded-full border hover:bg-gray-50 disabled:opacity-50 transition"
          >
            <ChevronLeft size={20} />
          </button>

          <span className="text-sm font-medium text-gray-600">
            Page {page} of {totalPages}
          </span>

          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page >= totalPages}
            className="p-2 rounded-full border hover:bg-gray-50 disabled:opacity-50 transition"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      )}
    </div>
  );
};

export default MyOrders;
