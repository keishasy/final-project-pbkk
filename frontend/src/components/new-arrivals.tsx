import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api/axios";

const NewArrivals = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get("/products", {
          params: {
            sort: "newest",
            limit: 3,
            page: 1,
          },
        });

        const data = Array.isArray(response.data)
          ? response.data
          : response.data.data || [];
        setProducts(data);
      } catch (error) {
        console.error("Gagal mengambil data produk:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const getImageUrl = (img) => {
    if (!img) return "https://placehold.co/400x400?text=No+Image";
    if (img.startsWith("http")) return img;
    return `http://localhost:3000/uploads/products/${img}`;
  };

  const formatRupiah = (num) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num);

  if (loading) {
    return <div className="text-center py-20">Loading New Arrivals...</div>;
  }

  return (
    <section className="container mx-auto px-6 py-16">
      <div className="flex flex-col md:flex-row gap-8 h-full">
        <div className="w-full md:w-1/4 bg-[#FFF0F5] rounded-[2rem] p-10 flex flex-col justify-center items-center text-center shadow-sm min-h-[400px]">
          <span className="text-sm font-bold tracking-widest text-pink-800 uppercase mb-2">
            New
          </span>
          <h2 className="text-4xl font-bold text-gray-900 mb-4">ARRIVALS</h2>
          <p className="text-gray-600 mb-8 leading-relaxed">
            Discover the newest products to arrive at Lumina Beauty. Curated
            just for you.
          </p>

          <Link
            to="/shop"
            className="bg-[#DB2777] hover:bg-[#BE185D] text-white px-10 py-3.5 rounded-full font-semibold transition-all shadow-lg hover:shadow-xl w-full md:w-auto"
          >
            SHOP ALL
          </Link>
        </div>

        <div className="w-full md:w-3/4 relative flex items-center">
          <button className="absolute -left-4 z-10 bg-white p-3 rounded-full shadow-md hover:bg-gray-50 text-gray-600 hidden md:block">
            <ChevronLeft size={20} />
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 w-full">
            {products.map((product) => {
              const imageUrl = getImageUrl(product.images?.[0]?.url);

              return (
                <Link
                  to={`/product/${product.id}`}
                  key={product.id}
                  className="group cursor-pointer"
                >
                  <div className="relative overflow-hidden rounded-2xl bg-gray-100 mb-4 aspect-[3/4]">
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="h-full w-full object-cover transform group-hover:scale-105 transition duration-500 ease-in-out"
                      onError={(e) => {
                        e.target.src =
                          "https://placehold.co/400x400?text=No+Image";
                      }}
                    />
                    <div className="absolute top-3 left-3 bg-white px-2 py-1 text-xs font-bold rounded-md shadow-sm text-[#DB2777]">
                      NEW
                    </div>
                  </div>

                  <div className="text-center px-2">
                    <h3 className="text-lg font-medium text-gray-900 mb-1 line-clamp-1 group-hover:text-[#DB2777] transition-colors">
                      {product.name}
                    </h3>
                    <p className="text-sm text-gray-500 mb-3 uppercase tracking-wide">
                      {product.brand || "Lumina"}
                    </p>

                    <div className="flex justify-center items-center gap-2">
                      <span className="text-lg font-bold text-gray-900">
                        {formatRupiah(Number(product.price))}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}

            {products.length === 0 && (
              <div className="col-span-3 text-center py-10 text-gray-400 italic">
                No new arrivals yet.
              </div>
            )}
          </div>

          <button className="absolute -right-4 z-10 bg-white p-3 rounded-full shadow-md hover:bg-gray-50 text-gray-600 hidden md:block">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </section>
  );
};

export default NewArrivals;
