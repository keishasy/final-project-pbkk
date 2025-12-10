import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Hero from "../components/hero";
import NewArrivals from "../components/new-arrivals";
import ProductCard from "../components/product-cart";
import CategorySection from "../components/category";
import Footer from "../components/footer";
import api from "../api/axios";

const Home = () => {
  // popular products state
  const [popularProducts, setPopularProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPopular = async () => {
      setLoading(true);
      try {
        // fetch best-selling products
        const res = await api.get("/products", {
          params: { sort: "best_selling", limit: 4 },
        });

        // response fallback handling
        let data = Array.isArray(res.data) ? res.data : res.data.data || [];

        // fallback to newest if empty
        if (data.length === 0) {
          const fallbackRes = await api.get("/products", {
            params: { sort: "newest", limit: 4 },
          });
          data = Array.isArray(fallbackRes.data)
            ? fallbackRes.data
            : fallbackRes.data.data || [];
        }

        setPopularProducts(data);
      } catch (error) {
        console.error("Failed load popular products", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPopular();
  }, []);

  // resolve image URL
  const getImageUrl = (img) => {
    if (!img) return "https://placehold.co/400x400?text=No+Image";
    if (img.startsWith("http")) return img;
    return `http://localhost:3000/uploads/products/${img}`;
  };

  // format IDR currency
  const formatRupiah = (num) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num);

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      <Hero />

      <NewArrivals />

      <CategorySection />

      <section className="container mx-auto px-6 mt-16 mb-24">
        <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight mb-3">
              POPULAR THIS WEEK
            </h2>
            <p className="text-gray-500 text-lg md:text-l font-light">
              Don't miss out on our best-selling items
            </p>
          </div>
          <Link
            to="/shop?sort=best_selling"
            className="text-xs font-bold text-[#DB2777] hover:text-pink-800 tracking-widest border-b-2 border-[#DB2777] pb-1 transition"
          >
            VIEW ALL PRODUCTS
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          {loading ? (
            [1, 2, 3, 4].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-100 aspect-square rounded-2xl mb-4"></div>
                <div className="h-4 bg-gray-100 w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-100 w-1/2"></div>
              </div>
            ))
          ) : popularProducts.length > 0 ? (
            popularProducts.map((item) => (
              <ProductCard
                key={item.id}
                id={item.id}
                name={item.name}
                brand={item.brand || "Lumina"}
                category={item.category?.name || "Beauty"}
                price={formatRupiah(item.price)}
                image={getImageUrl(item.images?.[0]?.url)}
              />
            ))
          ) : (
            <p className="col-span-4 text-center text-gray-400 py-10">
              Products coming soon.
            </p>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
