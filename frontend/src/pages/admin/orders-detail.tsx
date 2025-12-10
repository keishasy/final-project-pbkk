import React, { useState, useEffect } from "react";
import { X, Package, DollarSign } from "lucide-react";
import api from "../../api/axios";

const OrderDetail = ({ orderId, onClose, formatRupiah }) => {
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
        return `${base} bg-yellow-100 text-yellow-700`;
      case "cancelled":
        return `${base} bg-red-100 text-red-700`;
      default:
        return `${base} bg-gray-100 text-gray-700`;
    }
  };

  if (loading)
    return (
      <ModalWrapper onClose={onClose}>
        <div className="p-8 text-center">Loading Order #{orderId}...</div>
      </ModalWrapper>
    );

  if (!detail)
    return (
      <ModalWrapper onClose={onClose}>
        <div className="p-8 text-center text-red-500">
          Order details not found.
        </div>
      </ModalWrapper>
    );

  return (
    <ModalWrapper onClose={onClose}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 border-r border-gray-100 pr-6 space-y-5">
          <div className="pb-3 border-b border-gray-100">
            <span className={getStatusBadge(detail.status)}>
              {detail.status}
            </span>
            <h3 className="text-xl font-bold mt-2">Order #{detail.id}</h3>
            <p className="text-sm text-gray-500">
              {new Date(detail.createdAt).toLocaleString()}
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-gray-700">Customer Info</h4>
            <p className="text-sm">{detail.user?.name || "Guest"}</p>
            <p className="text-xs text-gray-500">{detail.user?.email}</p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-gray-700">Shipping Address</h4>
            <p className="text-sm text-gray-600 leading-relaxed">
              {detail.address}
            </p>
          </div>
        </div>

        <div className="md:col-span-2 space-y-4">
          <h4 className="font-bold text-gray-700">
            Products ({detail.items.length})
          </h4>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {detail.items.map((item) => (
              <div
                key={item.id}
                className="flex justify-between items-start border-b border-gray-50 pb-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gray-100 rounded-md">
                    <img
                      src={
                        item.product?.images?.[0]?.url ||
                        "https://placehold.co/50"
                      }
                      alt={item.product?.name}
                      className="w-full h-full object-cover rounded-md"
                    />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{item.product?.name}</p>
                    <p className="text-xs text-gray-500">
                      Qty: {item.quantity} x {formatRupiah(item.unitPrice)}
                    </p>
                  </div>
                </div>
                <span className="font-bold text-sm">
                  {formatRupiah(item.quantity * item.unitPrice)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-gray-200">
            <div className="flex justify-between font-bold text-lg">
              <span>Grand Total</span>
              <span className="text-[#DB2777]">
                {formatRupiah(detail.totalPrice)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </ModalWrapper>
  );
};

const ModalWrapper = ({ children, onClose }) => (
  <div
    className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
    onClick={onClose}
  >
    <div
      className="bg-white rounded-3xl max-w-4xl w-full p-8 relative shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-800 transition"
      >
        <X size={24} />
      </button>
      <div className="mb-4">
        <h3 className="text-xl font-bold">Order Details</h3>
      </div>
      {children}
    </div>
  </div>
);

export default OrderDetail;
