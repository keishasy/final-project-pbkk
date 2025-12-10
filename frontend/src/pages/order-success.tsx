import React from "react";
import { Link, useLocation } from "react-router-dom";
import { CheckCircle, ArrowRight } from "lucide-react";
import Footer from "../components/footer";

const OrderSuccess = () => {
  const location = useLocation();
  const { orderNumber } = location.state;

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      <main className="container mx-auto px-6 py-20 flex flex-col items-center text-center">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-6 shadow-sm animate-bounce">
          <CheckCircle size={48} />
        </div>

        <h1 className="text-4xl font-bold mb-3 text-gray-900">
          Order Placed Successfully!
        </h1>

        <div className="bg-gray-50 border border-gray-200 px-6 py-4 rounded-2xl mb-8 shadow-sm">
          <p className="text-gray-500 text-sm mb-1">Your Order Number</p>
          <p className="text-2xl font-extrabold text-gray-800 tracking-wide">
            {orderNumber ? orderNumber : "ORD-XXXX-XXXX"}
          </p>
        </div>

        <p className="text-gray-500 max-w-md mb-10 text-lg">
          Thank you for your purchase. Your order is being processed and will be
          shipped to your address soon.
        </p>

        <div className="flex gap-4">
          <Link
            to="/orders"
            className="bg-white border border-gray-200 text-gray-700 px-8 py-3 rounded-full font-bold hover:bg-gray-50 transition"
          >
            View My Orders
          </Link>

          <Link
            to="/shop"
            className="bg-[#DB2777] text-white px-8 py-3 rounded-full font-bold shadow-lg hover:bg-pink-700 transition flex items-center gap-2"
          >
            Continue Shopping <ArrowRight size={18} />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default OrderSuccess;
