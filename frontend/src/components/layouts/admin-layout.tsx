import { useState, useEffect } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  LogOut,
  Bell,
  User,
} from "lucide-react";

const AdminLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [user, setUser] = useState<{ name: string; email: string } | null>(
    null
  );

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error("Error parsing user data", error);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/");

    setTimeout(() => {
      window.location.reload();
    }, 100);
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="flex h-screen bg-gray-50 font-sans text-gray-800">
      <aside className="w-64 bg-white border-r border-gray-100 flex flex-col fixed h-full z-10 shadow-sm">
        <div className="h-20 flex items-center px-8 border-b border-gray-50">
          <Link
            to="/"
            className="text-2xl font-extrabold text-[#DB2777] tracking-tighter"
          >
            Lumina.
          </Link>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          <p className="px-4 text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
            Menu
          </p>

          <Link
            to="/admin/dashboard"
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium ${
              isActive("/admin/dashboard")
                ? "bg-[#DB2777] text-white shadow-lg shadow-pink-200"
                : "text-gray-500 hover:bg-pink-50 hover:text-[#DB2777]"
            }`}
          >
            <LayoutDashboard size={20} /> Dashboard
          </Link>

          <Link
            to="/admin/products"
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium ${
              isActive("/admin/products") || isActive("/admin/products/new")
                ? "bg-[#DB2777] text-white shadow-lg shadow-pink-200"
                : "text-gray-500 hover:bg-pink-50 hover:text-[#DB2777]"
            }`}
          >
            <Package size={20} /> Products
          </Link>

          <Link
            to="/admin/orders"
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 font-medium ${
              isActive("/admin/orders")
                ? "bg-[#DB2777] text-white shadow-lg shadow-pink-200"
                : "text-gray-500 hover:bg-pink-50 hover:text-[#DB2777]"
            }`}
          >
            <ShoppingBag size={20} /> Orders
          </Link>
        </nav>

        <div className="p-4 border-t border-gray-100 bg-gray-50/50">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-[#DB2777] shadow-sm">
              <User size={20} />
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-gray-800 truncate">
                {user?.name || "Admin User"}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {user?.email || "admin@lumina.com"}
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full px-4 py-2.5 text-red-500 hover:text-white hover:bg-red-500 rounded-xl transition-all font-bold text-sm border border-red-100 hover:border-red-500 shadow-sm"
          >
            <LogOut size={16} /> Log Out
          </button>
        </div>
      </aside>

      <div className="flex-1 ml-64 flex flex-col min-w-0">
        <header className="h-20 bg-white border-b border-gray-50 flex items-center justify-between px-8 sticky top-0 z-20">
          <h2 className="text-xl font-bold text-gray-800 capitalize">
            {location.pathname.split("/").pop()?.replace("-", " ") ||
              "Admin Area"}
          </h2>

          <div className="flex items-center gap-4">
            <button className="p-2.5 text-gray-400 hover:text-[#DB2777] hover:bg-pink-50 rounded-full transition relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
            </button>

            <div className="hidden md:flex items-center gap-3 pl-6 border-l border-gray-100">
              <div className="text-right">
                <span className="block text-xs font-bold text-gray-400 uppercase tracking-wider">
                  Role
                </span>
                <span className="block text-sm font-bold text-[#DB2777]">
                  Admin
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="p-8 overflow-y-auto h-full bg-gray-50/30">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
