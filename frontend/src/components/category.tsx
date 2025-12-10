import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import skincareImg from "../assets/category/skincare.jpeg";
import makeupImg from "../assets/category/makeup.jpeg";
import fragranceImg from "../assets/category/fragrance.jpeg";
import haircareImg from "../assets/category/haircare.jpeg";
import bodyImg from "../assets/category/bath.jpeg";
import defaultImg from "../assets/category/default.jpeg";

const CategorySection = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/categories");
        setCategories(response.data);
      } catch (error) {
        console.error("Gagal load kategori:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const getCategoryImage = (categoryName) => {
    const name = categoryName.toLowerCase();
    if (name.includes("makeup")) return makeupImg;
    if (name.includes("skincare")) return skincareImg;
    if (name.includes("hair")) return haircareImg;
    if (name.includes("fragrance") || name.includes("parfum"))
      return fragranceImg;
    if (name.includes("body") || name.includes("bath")) return bodyImg;
    return defaultImg;
  };

  const handleCategoryClick = (categoryId) => {
    navigate(`/shop?categoryId=${categoryId}`);
  };

  if (loading) return null;

  return (
    <section className="container mx-auto px-6 py-12 md:py-15">
      <div className="text-center mb-12 md:mb-16">
        <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight mb-3">
          SHOP BY CATEGORY
        </h2>
        <p className="text-gray-500 text-lg md:text-l font-light">
          Find exactly what you need for your daily routine
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-8 md:gap-12">
        {categories.map((cat) => (
          <div
            key={cat.id}
            onClick={() => handleCategoryClick(cat.id)}
            className="group flex flex-col items-center cursor-pointer transition-all duration-300"
          >
            <div className="w-32 h-32 md:w-48 md:h-48 rounded-full overflow-hidden border-[5px] border-transparent group-hover:border-[#DB2777] transition-all duration-300 shadow-lg relative bg-gray-100">
              <img
                src={getCategoryImage(cat.name)}
                alt={cat.name}
                className="w-full h-full object-cover transform group-hover:scale-110 transition duration-500 ease-in-out"
                onError={(e) => {
                  e.target.src =
                    "https://via.placeholder.com/200?text=No+Image";
                }}
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300"></div>
            </div>

            <span className="mt-5 text-lg md:text-xl font-semibold text-gray-700 group-hover:text-[#DB2777] transition-colors uppercase tracking-wide">
              {cat.name}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
};

export default CategorySection;
