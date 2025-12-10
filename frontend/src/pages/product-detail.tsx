import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Minus,
  Plus,
  ShoppingBag,
  ArrowLeft,
  Heart,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Footer from "../components/footer";
import api from "../api/axios";
import { useAuthModal } from "../context/AuthModalContext";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { openAuthModal } = useAuthModal();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await api.get(`/products/${id}`);
        setProduct(response.data);
      } catch (error) {
        console.error("Gagal ambil detail produk:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const getImageUrl = (img) => {
    if (!img) return "https://placehold.co/600x600?text=No+Image";
    if (img.startsWith("http")) return img;
    return `http://localhost:3000/uploads/products/${img}`;
  };

  const handleQuantity = (type) => {
    if (!product || !product.stock) return;
    if (type === "plus") {
      if (quantity < product.stock) setQuantity(quantity + 1);
    } else {
      if (quantity > 1) setQuantity(quantity - 1);
    }
  };

  const handlePrevImage = (imgLength) => {
    setActiveImageIndex((prev) => (prev === 0 ? imgLength - 1 : prev - 1));
  };

  const handleNextImage = (imgLength) => {
    setActiveImageIndex((prev) => (prev === imgLength - 1 ? 0 : prev + 1));
  };

  const addToCart = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login first!");
      openAuthModal("login");
      return;
    }

    if (!product || !product.id) {
      alert("Failed to add to cart: Product data is missing.");
      return;
    }

    setIsAdding(true);

    try {
      await api.post("/cart", {
        productId: product.id,
        quantity: quantity,
      });
      alert("Success added to cart!");
    } catch (error) {
      console.error("Gagal masuk keranjang:", error);
      alert("Failed to add to cart.");
    } finally {
      setIsAdding(false);
    }
  };

  const formatRupiah = (num) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num);

  if (loading) return <div className="text-center py-20">Loading...</div>;
  if (!product)
    return <div className="text-center py-20">Product not found.</div>;

  const images =
    product.images?.length > 0
      ? product.images.map((img) => getImageUrl(img.url))
      : ["https://placehold.co/600x600?text=No+Image"];

  const activeImage = images[activeImageIndex];

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      <main className="container mx-auto px-6 py-10 max-w-6xl">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-500 hover:text-[#DB2777] mb-8 transition-colors text-sm font-medium"
        >
          <ArrowLeft size={18} /> Back
        </button>

        <div className="flex flex-col lg:flex-row gap-12 items-start">
          <div className="w-full lg:w-5/12">
            <div className="aspect-[4/5] w-full bg-gray-50 rounded-3xl overflow-hidden relative mb-4 flex items-center justify-center border border-gray-100 shadow-sm group">
              <img
                src={activeImage}
                alt={product.name}
                className="w-full h-full object-contain p-8 mix-blend-multiply"
              />

              {images.length > 1 && (
                <>
                  <button
                    onClick={() => handlePrevImage(images.length)}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 p-2 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110"
                  >
                    <ChevronLeft size={24} />
                  </button>
                  <button
                    onClick={() => handleNextImage(images.length)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 p-2 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110"
                  >
                    <ChevronRight size={24} />
                  </button>
                </>
              )}

              {product.stock === 0 && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <span className="bg-white text-black px-5 py-2 rounded-full font-bold uppercase tracking-wider text-xs">
                    Sold Out
                  </span>
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide justify-center">
                {images.map((imgUrl, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveImageIndex(index)}
                    className={`w-16 h-16 flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all bg-gray-50 ${
                      index === activeImageIndex
                        ? "border-[#DB2777] opacity-100 ring-2 ring-pink-100"
                        : "border-transparent opacity-60 hover:opacity-100 border-gray-200"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`Thumb ${index}`}
                      className="w-full h-full object-contain p-1 rounded-lg"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="w-full lg:w-7/12 flex flex-col pt-2">
            <div className="mb-4">
              <span className="text-[#DB2777] font-bold text-xs tracking-widest uppercase mb-2 block">
                {product.category?.name || "Beauty"}
              </span>
              <h1 className="text-3xl lg:text-4xl font-serif font-bold text-gray-900 leading-tight mb-2">
                {product.name}
              </h1>
              <p className="text-gray-500 font-medium text-lg">
                {product.brand || "Lumina Collection"}
              </p>
            </div>

            <div className="mb-6 border-b border-gray-100 pb-6">
              <p className="text-2xl font-bold text-gray-900">
                {formatRupiah(product.price)}
              </p>
            </div>

            <div className="mb-10">
              <h3 className="font-bold text-gray-900 mb-2 text-sm uppercase tracking-wide">
                Description
              </h3>
              <p className="text-gray-600 leading-relaxed text-base whitespace-pre-line break-words">
                {product.description ||
                  "No description available for this product."}
              </p>
            </div>

            <div className="flex flex-col gap-4 mt-6 max-w-sm">
              <div className="flex items-center justify-between border border-gray-300 rounded-full px-6 py-3 w-full">
                <button
                  onClick={() => handleQuantity("minus")}
                  disabled={quantity <= 1}
                  className="text-gray-400 hover:text-[#DB2777] disabled:opacity-30 transition"
                >
                  <Minus size={20} />
                </button>
                <span className="text-lg font-bold w-4 text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => handleQuantity("plus")}
                  disabled={quantity >= product.stock}
                  className="text-gray-400 hover:text-[#DB2777] disabled:opacity-30 transition"
                >
                  <Plus size={20} />
                </button>
              </div>

              <div className="flex gap-3 w-full">
                <button
                  onClick={addToCart}
                  disabled={product.stock === 0 || isAdding}
                  className="flex-1 bg-[#DB2777] text-white py-3.5 rounded-full font-bold text-base flex items-center justify-center gap-2 hover:bg-pink-700 transition-all shadow-lg hover:shadow-pink-200 disabled:bg-gray-300 disabled:cursor-not-allowed disabled:shadow-none"
                >
                  {isAdding ? (
                    "Adding..."
                  ) : (
                    <>
                      <ShoppingBag size={20} /> Add to Cart
                    </>
                  )}
                </button>

                <button className="p-3.5 border border-gray-200 rounded-full text-gray-400 hover:text-[#DB2777] hover:border-pink-200 hover:bg-pink-50 transition group bg-white">
                  <Heart size={22} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ProductDetail;
