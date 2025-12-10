import React from "react";
import { Link } from "react-router-dom";
import { ShoppingCart } from "lucide-react";

const ProductCard = ({ id, name, brand, price, image, category }) => {
  const getImageUrl = (img) => {
    if (!img) return "https://placehold.co/400x400?text=No+Image";
    if (img.startsWith("http")) return img;
    return `http://localhost:3000/uploads/products/${img}`;
  };

  return (
    <Link
      to={`/product/${id}`}
      className="group cursor-pointer flex flex-col items-center text-center"
    >
      <div className="relative w-full aspect-square bg-gray-50 rounded-xl overflow-hidden mb-4 border border-gray-100">
        <img
          src={getImageUrl(image)}
          alt={name}
          className="w-full h-full object-cover transform group-hover:scale-105 transition duration-500 ease-in-out"
          onError={(e) => {
            e.target.src = "https://placehold.co/400x400?text=No+Image";
          }}
        />

        <button className="absolute bottom-4 right-4 bg-white p-3 rounded-full shadow-md text-[#DB2777] translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 hover:bg-[#DB2777] hover:text-white">
          <ShoppingCart size={18} />
        </button>

        <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-500 rounded-md shadow-sm">
          {category}
        </div>
      </div>

      <div className="space-y-1 px-2 w-full">
        <h3 className="text-base font-bold text-gray-900 group-hover:text-[#DB2777] transition-colors leading-tight min-h-[2.5rem]">
          {name}
        </h3>

        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
          {brand}
        </p>

        <p className="text-base font-semibold text-gray-900 pt-1">{price}</p>
      </div>
    </Link>
  );
};

export default ProductCard;
