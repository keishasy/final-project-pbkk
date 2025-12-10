import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  ShoppingCart,
  User,
  LogOut,
  MapPin,
  Package,
  ChevronDown,
} from "lucide-react";
import AuthModal from "../components/auth-modal.tsx";
import { useAddressModal } from "../context/AddressModalContext";

type UserType = {
  name: string;
  email: string;
  role: string;
};

const Navbar = () => {
  const [keyword, setKeyword] = useState("");
  const [user, setUser] = useState<UserType | null>(null);
  const navigate = useNavigate();
  const { openModal } = useAddressModal();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalView, setModalView] = useState<"login" | "register">("login");

  const handleOpenModal = (view: "login" | "register") => {
    setModalView(view);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleAuthSuccess = (token: string, userData: UserType) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
    handleCloseModal();
  };

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error("Error parsing user data:", error);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/");
    window.location.reload();
  };

  const getFirstName = (fullName: string | undefined) => {
    if (!fullName) return "User";
    return fullName.split(" ")[0];
  };

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      navigate(`/shop?search=${keyword}`);
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-white shadow-sm border-b border-gray-100 font-sans">
      <div className="container mx-auto px-6 h-20 flex items-center justify-between gap-8">
        <Link
          to="/"
          className="text-3xl font-extrabold text-[#DB2777] tracking-tighter flex-shrink-0"
        >
          Lumina.
        </Link>

        <div className="hidden md:flex items-center gap-10 font-medium text-gray-600">
          <Link to="/" className="hover:text-[#DB2777] transition-colors">
            Home
          </Link>
          <Link to="/shop" className="hover:text-[#DB2777] transition-colors">
            Shop
          </Link>
        </div>

        <div className="hidden md:flex items-center flex-1 max-w-md relative">
          <input
            type="text"
            placeholder="Search Products and Brand"
            className="w-full bg-gray-50 border border-gray-200 rounded-full py-2.5 pl-12 pr-4 text-sm focus:outline-none focus:border-[#DB2777] focus:bg-white transition-all"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={handleSearch}
          />
          <Search className="absolute left-4 text-gray-400" size={18} />
        </div>

        <div className="flex items-center gap-6 flex-shrink-0">
          <Link
            to="/cart"
            className="text-gray-600 hover:text-[#DB2777] font-medium flex items-center gap-2"
          >
            <ShoppingCart size={20} />
            <span className="hidden lg:inline">Cart</span>
          </Link>

          {user ? (
            <div className="relative group py-4">
              <button className="flex items-center gap-2 bg-pink-50 text-[#DB2777] px-4 py-2 rounded-full font-bold text-sm hover:bg-pink-100 transition">
                <User size={18} />
                <span>Hi, {getFirstName(user.name)}!</span>
                <ChevronDown
                  size={14}
                  className="group-hover:rotate-180 transition-transform duration-300"
                />
              </button>

              <div className="absolute right-0 top-full pt-2 w-72 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform group-hover:translate-y-0 translate-y-2 z-50">
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                  <div className="p-5 border-b border-gray-50 bg-gray-50/50">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center text-[#DB2777] font-bold">
                        <User size={20} />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 text-base truncate">
                          {user.name}
                        </h4>
                        <p className="text-xs text-gray-500 truncate">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-2 space-y-1">
                    <Link
                      to="/orders"
                      className="flex items-center gap-3 px-4 py-2.5 text-gray-600 hover:bg-pink-50 hover:text-[#DB2777] rounded-xl transition-colors text-sm font-medium"
                    >
                      <Package size={18} /> My Orders
                    </Link>
                    <button
                      onClick={openModal}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-600 hover:bg-pink-50 hover:text-[#DB2777] rounded-xl transition-colors text-sm font-medium text-left"
                    >
                      <MapPin size={18} /> Shipping Address
                    </button>
                  </div>

                  <div className="p-2 border-t border-gray-50">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-red-500 hover:bg-red-50 rounded-xl transition-colors font-medium text-sm"
                    >
                      <LogOut size={18} /> Log Out
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <button
                onClick={() => handleOpenModal("login")}
                className="px-5 py-2 rounded-full font-bold text-sm text-[#DB2777] border border-[#DB2777] hover:bg-pink-50 transition"
              >
                Log In
              </button>
              <button
                onClick={() => handleOpenModal("register")}
                className="px-5 py-2 rounded-full font-bold text-sm bg-[#DB2777] text-white hover:shadow-lg hover:bg-pink-700 transition"
              >
                Sign Up
              </button>
            </div>
          )}
        </div>
      </div>
      <AuthModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        initialView={modalView}
        onAuthSuccess={handleAuthSuccess}
      />
    </nav>
  );
};

export default Navbar;
