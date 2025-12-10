import React, { useState, useEffect } from "react";
import { X, Package, MapPin, User, Calendar } from "lucide-react";
import api from "../../api/axios";

const OrderDetailModal = ({ orderId, onClose, formatRupiah }) => {
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const response = await api.get(`/orders/${orderId}`);
        setDetail(response.data);
      } catch (error) {
        console.error("Gagal ambil detail:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [orderId]);

  const getStatusBadge = (status) => {
    const base = "px-3 py-1 rounded-full text-xs font-bold capitalize";
    switch (status) {
      case "delivered":
        return `${base} bg-green-100 text-green-700`;
      case "shipped":
        return `${base} bg-blue-100 text-blue-700`;
      case "processing":
        return `${base} bg-blue-50 text-blue-600`;
      case "cancelled":
        return `${base} bg-red-100 text-red-700`;
      default:
        return `${base} bg-yellow-100 text-yellow-700`;
    }
  };

  const getImageUrl = (img) => {
    if (!img) return "https://placehold.co/100";
    if (img.startsWith("http")) return img;
    return `http://localhost:3000/uploads/products/${img}`;
  };

  const ModalWrapper = ({ children }) => (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 relative shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-800 transition bg-gray-100 rounded-full"
        >
          <X size={20} />
        </button>
        {children}
      </div>
    </div>
  );

  if (loading)
    return (
      <ModalWrapper>
        <div className="p-10 text-center">Loading Order Details...</div>
      </ModalWrapper>
    );
  if (!detail)
    return (
      <ModalWrapper>
        <div className="p-10 text-center text-red-500">Order not found.</div>
      </ModalWrapper>
    );

  return (
    <ModalWrapper>
      <div className="flex justify-between items-start mb-6 border-b border-gray-100 pb-4 pr-10">
        <div>
          <h3 className="text-xl font-bold text-gray-800">
            Order #{detail.id}
          </h3>
          <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
            <Calendar size={14} /> {new Date(detail.createdAt).toLocaleString()}
          </p>
        </div>
        <span className={getStatusBadge(detail.status)}>{detail.status}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div>
            <h4 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
              <User size={18} className="text-[#DB2777]" /> Customer Info
            </h4>
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
              <p className="text-sm font-bold text-gray-900">
                {detail.user?.name || "Guest"}
              </p>
              <p className="text-xs text-gray-500">{detail.user?.email}</p>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
              <MapPin size={18} className="text-[#DB2777]" /> Shipping Address
            </h4>
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
              <p className="text-sm text-gray-600 leading-relaxed">
                {detail.address}
              </p>
            </div>
          </div>
        </div>

        <div>
          <h4 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
            <Package size={18} className="text-[#DB2777]" /> Order Items (
            {detail.items.length})
          </h4>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
            {detail.items.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 p-2 border border-gray-100 rounded-xl bg-white"
              >
                <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 border border-gray-200">
                  <img
                    src={getImageUrl(item.product?.images?.[0]?.url)}
                    alt={item.product?.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-gray-800 line-clamp-1">
                    {item.product?.name}
                  </p>
                  <p className="text-xs text-gray-500 mb-1">
                    Qty: {item.quantity}
                  </p>
                  <p className="text-sm font-medium text-[#DB2777]">
                    {formatRupiah(item.unitPrice)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center">
            <span className="text-gray-600 font-medium">Grand Total</span>
            <span className="text-xl font-bold text-gray-900">
              {formatRupiah(detail.totalPrice)}
            </span>
          </div>
        </div>
      </div>
    </ModalWrapper>
  );
};

export default OrderDetailModal;
