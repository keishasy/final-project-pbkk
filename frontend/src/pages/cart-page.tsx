import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Trash2,
  Plus,
  Minus,
  MapPin,
  ArrowRight,
  ShoppingBag,
} from "lucide-react";
import api from "../api/axios";
import Navbar from "../components/navbar";
import Footer from "../components/footer";
import ShippingAddressModal from "../components/shipping-address-modal";

const CartPage = () => {
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);
  const [address, setAddress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const cartRes = await api.get("/cart");
        const items = Array.isArray(cartRes.data)
          ? cartRes.data
          : cartRes.data.items || [];
        setCartItems(items);

        const addrRes = await api.get("/addresses/me");
        if (addrRes.data.length > 0) {
          const mainAddr =
            addrRes.data.find((a) => a.isMain) || addrRes.data[0];
          setAddress(mainAddr);
        }
      } catch (error) {
        console.error("Gagal memuat data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const updateQuantity = async (itemId, currentQty, type) => {
    const newQty = type === "plus" ? currentQty + 1 : currentQty - 1;
    if (newQty < 1) return;

    setCartItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, quantity: newQty } : item
      )
    );

    try {
      await api.patch(`/cart/${itemId}`, { quantity: newQty });
    } catch (error) {
      console.error("Gagal update qty:", error);
      const res = await api.get("/cart");
      setCartItems(res.data);
    }
  };

  const removeItem = async (itemId) => {
    if (!window.confirm("Hapus item ini dari keranjang?")) return;

    try {
      await api.delete(`/cart/${itemId}`);
      setCartItems((prev) => prev.filter((item) => item.id !== itemId));
    } catch (error) {
      console.error("Gagal hapus item:", error);
    }
  };

  const handleCheckout = async () => {
    if (!address) {
      alert("Mohon pilih alamat pengiriman terlebih dahulu.");
      setIsAddressModalOpen(true);
      return;
    }

    if (cartItems.length === 0) {
      alert("Keranjang belanja kosong.");
      return;
    }

    setIsCheckingOut(true);
    try {
      const addressString = `${address.recipientName} (${address.phone}) - ${address.fullAddress}`;

      const response = await api.post("/orders/checkout", {
        address: addressString,
      });

      const { orderNumber } = response.data;

      setCartItems([]);

      navigate("/order-success", { state: { orderNumber } });
    } catch (error) {
      console.error("Checkout failed:", error);
      alert(error.response?.data?.message || "Gagal membuat pesanan.");
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handleAddressSelect = (selectedAddress) => {
    setAddress(selectedAddress);
  };

  const subtotal = cartItems.reduce((sum, item) => {
    const price = Number(item.product?.price) || 0;
    return sum + price * item.quantity;
  }, 0);

  const shippingCost = 20000;
  const total = subtotal + shippingCost;

  const formatRupiah = (num) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num);

  const getImageUrl = (img) => {
    if (!img) return "https://placehold.co/100";
    if (img.startsWith("http")) return img;
    return `http://localhost:3000/uploads/products/${img}`;
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading Cart...
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900">
      <main className="container mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>

        {cartItems.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-gray-100">
            <div className="w-24 h-24 bg-pink-50 rounded-full flex items-center justify-center mx-auto mb-6 text-pink-300">
              <ShoppingBag size={40} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Your shopping cart is empty
            </h2>
            <p className="text-gray-500 mb-8">
              Start adding products to continue.
            </p>
            <Link
              to="/shop"
              className="bg-[#DB2777] text-white px-8 py-3.5 rounded-full font-bold shadow-lg hover:bg-pink-700 transition"
            >
              Shop Now
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="lg:w-2/3 space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex gap-4 items-center transition-transform hover:shadow-md"
                >
                  <div className="w-24 h-24 bg-gray-50 rounded-xl flex-shrink-0 overflow-hidden">
                    <img
                      src={getImageUrl(item.product?.images?.[0]?.url)}
                      alt={item.product?.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 line-clamp-1">
                      {item.product?.name}
                    </h3>
                    <p className="text-xs text-gray-500 mb-2 uppercase tracking-wider">
                      {item.product?.brand || "Brand"}
                    </p>
                    <p className="text-[#DB2777] font-bold">
                      {formatRupiah(item.product?.price)}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-3">
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-gray-400 hover:text-red-500 transition p-1"
                    >
                      <Trash2 size={20} />
                    </button>

                    <div className="flex items-center gap-3 bg-gray-50 rounded-full px-3 py-1.5 border border-gray-200">
                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity, "minus")
                        }
                        className="text-gray-500 hover:text-[#DB2777] disabled:opacity-30"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="text-sm font-bold w-4 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity, "plus")
                        }
                        className="text-gray-500 hover:text-[#DB2777]"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:w-1/3">
              <div className="bg-white p-6 rounded-3xl shadow-lg border border-gray-100 sticky top-24">
                <h3 className="text-xl font-bold mb-6">Order Summary</h3>

                <div className="mb-6 p-4 bg-pink-50 rounded-xl border border-pink-100">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="text-sm font-bold text-gray-700 flex items-center gap-2">
                      <MapPin size={16} className="text-[#DB2777]" /> Shipping
                      To
                    </h4>
                    <button
                      onClick={() => setIsAddressModalOpen(true)}
                      className="text-xs font-bold text-[#DB2777] hover:underline uppercase tracking-wide"
                    >
                      Change
                    </button>
                  </div>
                  {address ? (
                    <div className="text-sm text-gray-600">
                      <p className="font-medium text-gray-900">
                        {address.recipientName}
                      </p>
                      <p className="text-xs mb-1 text-gray-500">
                        {address.phone}
                      </p>
                      <p className="leading-snug text-xs">
                        {address.fullAddress}
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 italic">
                      Please select an address
                    </p>
                  )}
                </div>

                <div className="space-y-3 text-sm text-gray-600 border-b border-gray-100 pb-4 mb-4">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-medium text-gray-900">
                      {formatRupiah(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery</span>
                    <span className="font-medium text-gray-900">
                      {formatRupiah(shippingCost)}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between items-center mb-8">
                  <span className="text-lg font-bold text-gray-900">Total</span>
                  <span className="text-2xl font-bold text-[#DB2777]">
                    {formatRupiah(total)}
                  </span>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={isCheckingOut || cartItems.length === 0}
                  className="w-full bg-[#DB2777] text-white py-4 rounded-full font-bold text-lg shadow-lg hover:bg-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2 transform hover:-translate-y-1"
                >
                  {isCheckingOut ? (
                    "Processing..."
                  ) : (
                    <>
                      Checkout <ArrowRight size={20} />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />

      <ShippingAddressModal
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
        onSelectAddress={handleAddressSelect}
      />
    </div>
  );
};

export default CartPage;
