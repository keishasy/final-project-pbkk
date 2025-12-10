import React, { useState, useEffect } from "react";
import { MapPin, Plus, Trash2, Edit, CheckCircle } from "lucide-react";
import api from "../api/axios";

const ShippingAddressList = () => {
  const [view, setView] = useState("list");
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    id: null,
    recipientName: "",
    phone: "",
    fullAddress: "",
    isMain: false,
  });

  const fetchAddresses = async () => {
    setLoading(true);
    try {
      const response = await api.get("/addresses/me");
      setAddresses(response.data);
    } catch (error) {
      console.error("Failed to fetch addresses:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const isUpdate = !!formData.id;
    const endpoint = isUpdate ? `/addresses/${formData.id}` : "/addresses";
    const method = isUpdate ? api.patch : api.post;
    try {
      await method(endpoint, formData);
      alert(`Address ${isUpdate ? "updated" : "added"} successfully!`);
      fetchAddresses();
      setView("list");
      setFormData({
        id: null,
        recipientName: "",
        phone: "",
        fullAddress: "",
        isMain: false,
      });
    } catch (error) {
      console.error("Submit error:", error);
      alert("Failed to save address.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    if (!window.confirm("Delete this address?")) return;
    try {
      await api.delete(`/addresses/${id}`);
      fetchAddresses();
    } catch (error) {
      console.error(error);
    }
  };

  const handleEditStart = (address) => {
    setFormData({
      id: address.id,
      recipientName: address.recipientName,
      phone: address.phone,
      fullAddress: address.fullAddress,
      isMain: address.isMain,
    });
    setView("form");
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 min-h-[400px]">
      <div className="flex justify-between items-center mb-8 border-b border-gray-100 pb-4">
        <h2 className="text-2xl font-bold text-gray-800">
          {view === "list"
            ? "Shipping Addresses"
            : formData.id
            ? "Edit Address"
            : "Add New Address"}
        </h2>
        {view === "list" && (
          <button
            onClick={() => {
              setFormData({
                id: null,
                recipientName: "",
                phone: "",
                fullAddress: "",
                isMain: false,
              });
              setView("form");
            }}
            className="bg-[#DB2777] text-white px-5 py-2.5 rounded-xl flex items-center gap-2 hover:bg-pink-700 transition-colors shadow-md font-medium text-sm"
          >
            <Plus size={18} /> Add New
          </button>
        )}
      </div>

      {view === "list" && (
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-10 text-gray-400">
              Loading addresses...
            </div>
          ) : addresses.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-200">
              <MapPin size={40} className="text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">
                You haven't saved any addresses yet.
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className={`border p-5 rounded-xl relative group transition-all ${
                    addr.isMain
                      ? "border-[#DB2777] bg-pink-50/10"
                      : "border-gray-200 hover:border-pink-200 hover:shadow-sm"
                  }`}
                >
                  {addr.isMain && (
                    <div className="absolute top-4 right-4 bg-pink-100 text-[#DB2777] px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                      <CheckCircle size={12} /> Main
                    </div>
                  )}

                  <h4 className="font-bold text-gray-900 text-lg mb-1">
                    {addr.recipientName}
                  </h4>
                  <p className="text-gray-500 text-sm mb-3">{addr.phone}</p>
                  <p className="text-gray-700 text-sm leading-relaxed max-w-2xl">
                    {addr.fullAddress}
                  </p>

                  <div className="flex gap-3 mt-4 pt-4 border-t border-gray-100">
                    <button
                      onClick={() => handleEditStart(addr)}
                      className="text-sm font-medium text-gray-600 hover:text-[#DB2777] flex items-center gap-1 transition-colors"
                    >
                      <Edit size={14} /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="text-sm font-medium text-gray-600 hover:text-red-600 flex items-center gap-1 transition-colors"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {view === "form" && (
        <form onSubmit={handleFormSubmit} className="max-w-xl">
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Receiver Name
              </label>
              <input
                type="text"
                name="recipientName"
                value={formData.recipientName}
                onChange={handleChange}
                className="w-full border border-gray-200 p-3 rounded-xl focus:border-[#DB2777] outline-none transition-colors"
                required
                placeholder="Full name of the receiver"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full border border-gray-200 p-3 rounded-xl focus:border-[#DB2777] outline-none transition-colors"
                required
                placeholder="Active phone number"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Address
              </label>
              <textarea
                name="fullAddress"
                rows={3}
                value={formData.fullAddress}
                onChange={handleChange}
                className="w-full border border-gray-200 p-3 rounded-xl focus:border-[#DB2777] outline-none transition-colors resize-none"
                required
                placeholder="Street, City, Postal Code"
              />
            </div>
            <div className="flex items-center gap-3 pt-2">
              <input
                type="checkbox"
                name="isMain"
                checked={formData.isMain}
                onChange={handleChange}
                id="isMain"
                className="w-5 h-5 text-[#DB2777] rounded focus:ring-[#DB2777] cursor-pointer"
              />
              <label
                htmlFor="isMain"
                className="text-sm font-medium text-gray-700 cursor-pointer select-none"
              >
                Set as Main Address
              </label>
            </div>
          </div>

          <div className="mt-8 flex gap-3">
            <button
              type="button"
              onClick={() => setView("list")}
              className="px-6 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-2.5 rounded-xl bg-[#DB2777] text-white font-bold hover:bg-pink-700 transition-colors shadow-lg disabled:opacity-70"
            >
              {isSubmitting ? "Saving..." : "Save Address"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default ShippingAddressList;
