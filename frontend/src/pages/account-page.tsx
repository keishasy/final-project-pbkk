import React, { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { User, MapPin, Package, LogOut, LayoutDashboard } from "lucide-react";
import MyOrders from "../components/my-orders";
import ShippingAddressList from "../components/shipping-address-list";
import Footer from "../components/footer";

const AccountPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    if (!token || !storedUser) {
      navigate("/login");
    } else {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
    window.location.reload();
  };

  const isOrdersPage = location.pathname === "/orders";
  const isAddressPage = location.pathname === "/address";

  const menuItems = [
    {
      path: "/account",
      name: "Dashboard",
      icon: <LayoutDashboard size={20} />,
    },
    { path: "/orders", name: "My Orders", icon: <Package size={20} /> },
    { path: "/address", name: "Shipping Address", icon: <MapPin size={20} /> },
  ];

  if (loading || !user)
    return <div className="text-center py-20">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
      <div className="container mx-auto px-6 py-12 flex-1">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Account</h1>

        <div className="flex flex-col lg:flex-row gap-10 items-start">
          <aside className="w-full lg:w-64 bg-white p-6 rounded-2xl shadow-lg h-min sticky top-24 z-10 border border-gray-100">
            <div className="space-y-1">
              {menuItems.map((item, idx) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={idx}
                    to={item.path}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-medium text-sm w-full text-left
                                            ${
                                              isActive
                                                ? "bg-[#DB2777] text-white shadow-md"
                                                : "text-gray-600 hover:bg-gray-100"
                                            }`}
                  >
                    {item.icon} {item.name}
                  </Link>
                );
              })}
            </div>
            <div className="mt-6 pt-4 border-t border-gray-100">
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors font-medium text-sm w-full"
              >
                <LogOut size={20} /> Log Out
              </button>
            </div>
          </aside>

          <main className="flex-1 space-y-8 min-w-0">
            {isOrdersPage ? (
              <MyOrders />
            ) : isAddressPage ? (
              <ShippingAddressList />
            ) : (
              <>
                <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
                  <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b border-gray-100 pb-4">
                    Welcome, {user.name}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-bold text-gray-700 mb-3 flex items-center gap-2">
                        <User size={18} /> Personal Info
                      </h4>
                      <div className="space-y-2 text-sm text-gray-600">
                        <p>
                          Name:{" "}
                          <span className="font-medium text-gray-900">
                            {user.name}
                          </span>
                        </p>
                        <p>
                          Email:{" "}
                          <span className="font-medium text-gray-900">
                            {user.email}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default AccountPage;
