import React, { useState, useEffect } from "react";
import { X, MapPin, Plus, Trash2, Edit, CheckCircle } from "lucide-react";
import api from "../api/axios";

const ShippingAddressModal = ({ isOpen, onClose, onSelectAddress }) => {
  if (!isOpen) return null;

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
    if (isOpen) fetchAddresses();
  }, [isOpen]);

  const handleSelect = (addr) => {
    if (onSelectAddress) {
      onSelectAddress(addr);
      onClose();
    }
  };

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
      alert(`Alamat berhasil ${isUpdate ? "diperbarui" : "ditambahkan"}!`);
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
      alert(error.response?.data?.message || "Gagal menyimpan alamat.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteAddress = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Yakin ingin menghapus alamat ini?")) return;
    try {
      await api.delete(`/addresses/${id}`);
      fetchAddresses();
    } catch (error) {
      console.error(error);
    }
  };

  const handleEditStart = (e, address) => {
    e.stopPropagation();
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
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-2xl w-full p-8 relative shadow-2xl transform transition-transform"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-800 transition"
        >
          <X size={24} />
        </button>

        {view === "list" && (
          <div className="flex flex-col h-full">
            <div className="mb-6 border-b pb-4">
              <h3 className="text-xl font-bold">
                {onSelectAddress ? "Select Address" : "Shipping Addresses"}
              </h3>
            </div>

            <div className="max-h-96 overflow-y-auto space-y-4 pr-2 mb-6">
              {loading ? (
                <div className="text-center py-10">Loading addresses...</div>
              ) : addresses.length === 0 ? (
                <div className="text-center py-10 text-gray-500 italic">
                  No addresses saved.
                </div>
              ) : (
                addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={`border border-gray-200 p-4 pr-28 rounded-xl transition-all bg-white relative group cursor-pointer 
                    ${
                      addr.isMain
                        ? "border-[#DB2777] ring-1 ring-[#DB2777]"
                        : "hover:border-[#DB2777] hover:shadow-md"
                    }`}
                    onClick={() => handleSelect(addr)}
                  >
                    {addr.isMain && (
                      <div className="absolute top-[-10px] left-3 bg-[#DB2777] text-white px-2 py-0.5 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm">
                        <CheckCircle size={12} /> Main Address
                      </div>
                    )}

                    <div className="mb-1 pt-2">
                      <div className="space-y-1">
                        <span className="font-bold text-gray-800 text-lg">
                          {addr.recipientName}
                        </span>
                        <p className="text-sm text-gray-600">{addr.phone}</p>
                        <p className="text-sm text-gray-700 flex items-start gap-2 pt-1 leading-relaxed">
                          <MapPin
                            size={16}
                            className="mt-1 flex-shrink-0 text-gray-400"
                          />
                          {addr.fullAddress}
                        </p>
                      </div>
                    </div>

                    {onSelectAddress && (
                      <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-xs font-bold text-[#DB2777] bg-pink-50 px-2 py-1 rounded-full">
                          Select
                        </span>
                      </div>
                    )}

                    <div
                      className="absolute bottom-3 right-3 flex gap-2 z-10"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={(e) => handleEditStart(e, addr)}
                        title="Edit"
                        className="bg-white border border-gray-200 p-2 rounded-lg shadow-sm text-gray-500 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition-all"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={(e) => handleDeleteAddress(e, addr.id)}
                        title="Delete"
                        className="bg-white border border-gray-200 p-2 rounded-lg shadow-sm text-gray-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex justify-end border-t pt-4">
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
                className="bg-[#DB2777] text-white px-8 py-3 rounded-full flex items-center gap-2 hover:bg-pink-700 transition-colors shadow-lg transform hover:-translate-y-1 font-bold w-full md:w-auto justify-center"
              >
                <Plus size={20} /> Add New Address
              </button>
            </div>
          </div>
        )}

        {view === "form" && (
          <>
            <h3 className="text-xl font-bold mb-6 border-b pb-4">
              {formData.id ? "Edit Address" : "Add New Address"}
            </h3>
            <form onSubmit={handleFormSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Receiver Name
                  </label>
                  <input
                    type="text"
                    name="recipientName"
                    value={formData.recipientName}
                    onChange={handleChange}
                    className="w-full border p-3 rounded-lg focus:border-pink-500 outline-none"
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
                    className="w-full border p-3 rounded-lg focus:border-pink-500 outline-none"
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
                    className="w-full border p-3 rounded-lg focus:border-pink-500 outline-none resize-none"
                    required
                    placeholder="Street, City, Postal Code"
                  />
                </div>

                <div className="flex items-center gap-2 pt-2 bg-gray-50 p-3 rounded-lg">
                  <input
                    type="checkbox"
                    name="isMain"
                    checked={formData.isMain}
                    onChange={handleChange}
                    id="isMain"
                    className="h-5 w-5 text-pink-600 rounded cursor-pointer"
                  />
                  <label
                    htmlFor="isMain"
                    className="text-sm font-medium text-gray-700 cursor-pointer"
                  >
                    Set as Main Address
                  </label>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3 border-t pt-4">
                <button
                  type="button"
                  onClick={() => setView("list")}
                  className="px-6 py-2 rounded-full text-gray-600 border border-gray-300 hover:bg-gray-100 font-medium"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-8 py-2 rounded-full bg-[#DB2777] text-white hover:bg-pink-700 font-bold shadow-lg"
                >
                  {isSubmitting ? "Saving..." : "Save Address"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default ShippingAddressModal;
