import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  DollarSign,
  ShoppingBag,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import api from "../../api/axios";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  const [summary, setSummary] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
  });
  const [salesTrend, setSalesTrend] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [orderStatus, setOrderStatus] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const [summaryRes, topRes, stockRes, statusRes] = await Promise.all([
          api.get("/dashboard/summary").catch((e) => ({ data: {} })),
          api.get("/dashboard/top-products").catch((e) => ({ data: [] })),
          api.get("/dashboard/low-stock").catch((e) => ({ data: [] })),
          api.get("/dashboard/order-status").catch((e) => ({ data: [] })),
        ]);

        setSummary(
          summaryRes.data.stats || { totalRevenue: 0, totalOrders: 0 }
        );
        setSalesTrend(summaryRes.data.trend || []);
        setTopProducts(topRes.data || []);
        setLowStock(stockRes.data || []);
        setOrderStatus(statusRes.data || []);
      } catch (error) {
        console.error("Gagal load dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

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

  const COLORS = ["#DB2777", "#FBBF24", "#10B981", "#3B82F6", "#9CA3AF"];

  if (loading)
    return <div className="p-10 text-center">Loading Dashboard...</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-800">Dashboard Overview</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm font-medium mb-1">
              Total Revenue
            </p>
            <h3 className="text-2xl font-bold text-gray-900">
              {formatRupiah(summary.totalRevenue)}
            </h3>
          </div>
          <div className="p-3 bg-green-50 text-green-600 rounded-full">
            <DollarSign size={24} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm font-medium mb-1">
              Total Orders
            </p>
            <h3 className="text-2xl font-bold text-gray-900">
              {summary.totalOrders}
            </h3>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-full">
            <ShoppingBag size={24} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm font-medium mb-1">
              Low Stock Items
            </p>
            <h3 className="text-2xl font-bold text-red-600">
              {lowStock.length}
            </h3>
          </div>
          <div className="p-3 bg-red-50 text-red-600 rounded-full">
            <AlertTriangle size={24} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-gray-800 flex items-center gap-2">
              <TrendingUp size={18} className="text-[#DB2777]" /> Sales Trend
            </h3>
          </div>
          <div className="h-72 w-full min-w-0">
            {Array.isArray(salesTrend) && salesTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <AreaChart data={salesTrend}>
                  <defs>
                    <linearGradient
                      id="colorRevenue"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#DB2777" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#DB2777" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#f0f0f0"
                  />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#9CA3AF", fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#9CA3AF", fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#2c2d2fff",
                      border: "none",
                      borderRadius: "8px",
                      color: "#fff",
                    }}
                    itemStyle={{ color: "#FBCFE8" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#DB2777"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400">
                No trend data yet.
              </div>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-6">Order Status</h3>
          <div className="h-64 w-full min-w-0">
            {Array.isArray(orderStatus) && orderStatus.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <PieChart>
                  <Pie
                    data={orderStatus}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="count"
                  >
                    {orderStatus.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400">
                No data.
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-4">
            Top 3 Selling Products
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-gray-500 border-b border-gray-100">
                <tr>
                  <th className="pb-3 font-medium">Product Name</th>
                  <th className="pb-3 font-medium">Price</th>
                  <th className="pb-3 font-medium text-right">Sold</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {Array.isArray(topProducts) && topProducts.length > 0 ? (
                  topProducts.slice(0, 3).map((product) => (
                    <tr key={product.id}>
                      <td className="py-3 font-medium text-gray-800 flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-gray-100 overflow-hidden flex-shrink-0 border">
                          <img
                            src={getImageUrl(product.images?.[0]?.url)}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <span className="line-clamp-1">{product.name}</span>
                      </td>
                      <td className="py-3 text-gray-500">
                        {formatRupiah(product.price)}
                      </td>
                      <td className="py-3 text-right font-bold text-[#DB2777]">
                        {product._count?.orderItems || 0}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="text-center py-4 text-gray-400">
                      No sales yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            Inventory Alert{" "}
            <span className="bg-red-100 text-red-600 text-xs px-2 py-0.5 rounded-full">
              {lowStock.length}
            </span>
          </h3>
          <div className="space-y-3">
            {Array.isArray(lowStock) && lowStock.length > 0 ? (
              lowStock.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 bg-red-50/50 rounded-xl border border-red-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white rounded-lg overflow-hidden border border-red-100 flex-shrink-0">
                      <img
                        src={getImageUrl(item.images?.[0]?.url)}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-800 line-clamp-1">
                        {item.name}
                      </p>
                      <p className="text-xs text-red-600 font-medium">
                        Only {item.stock} left
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate("/admin/products")}
                    className="text-xs bg-[#DB2777] text-white px-4 py-2 rounded-lg font-bold hover:bg-pink-700 transition shadow-sm"
                  >
                    Restock
                  </button>
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-sm">
                Inventory looks good! No alerts.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
