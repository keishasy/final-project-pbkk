import { useState, useEffect } from "react";
import {
  ChevronDown,
  X,
  Search,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useSearchParams } from "react-router-dom";
import Footer from "../components/footer";
import ProductCard from "../components/product-cart";

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);

  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get("search");
  const urlCategory = searchParams.get("categoryId");

  const [openDropdown, setOpenDropdown] = useState(null);

  const [queryParams, setQueryParams] = useState({
    page: 1,
    limit: 12,
    categoryId: "",
    brand: "",
    minPrice: "",
    maxPrice: "",
    search: "",
    sort: "newest",
  });

  const [labels, setLabels] = useState({
    category: "Category",
    brand: "Brand",
    price: "Price Range",
    sort: "Newest Arrivals",
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const priceRanges = [
    { label: "Under Rp 100k", min: 0, max: 100000 },
    { label: "Rp 100k - Rp 300k", min: 100000, max: 300000 },
    { label: "Above Rp 300k", min: 300000, max: 999999999 },
  ];

  useEffect(() => {
    setQueryParams((prev) => ({
      ...prev,
      search: urlSearch || "",
      categoryId: urlCategory || "",
      page: 1,
    }));
  }, [urlSearch, urlCategory]);

  useEffect(() => {
    const fetchMasterData = async () => {
      try {
        const catRes = await fetch("http://localhost:3000/categories");
        const catData = await catRes.json();
        setCategories(catData);

        if (urlCategory) {
          const selectedCat = catData.find((c) => c.id == urlCategory);
          if (selectedCat) {
            setLabels((prev) => ({ ...prev, category: selectedCat.name }));
          }
        }

        const brandRes = await fetch("http://localhost:3000/products/brands");
        const brandData = await brandRes.json();
        setBrands(brandData);
      } catch (err) {
        console.error("Gagal load data master:", err);
      }
    };
    fetchMasterData();
  }, [urlCategory]);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (queryParams.page) params.append("page", queryParams.page);
        if (queryParams.limit) params.append("limit", queryParams.limit);

        if (queryParams.categoryId)
          params.append("categoryId", queryParams.categoryId);
        if (queryParams.brand) params.append("brand", queryParams.brand);
        if (queryParams.minPrice)
          params.append("minPrice", queryParams.minPrice);
        if (queryParams.maxPrice)
          params.append("maxPrice", queryParams.maxPrice);
        if (queryParams.search) params.append("search", queryParams.search);
        if (queryParams.sort) params.append("sort", queryParams.sort);

        const res = await fetch(
          `http://localhost:3000/products?${params.toString()}`
        );
        const data = await res.json();

        const productList = Array.isArray(data) ? data : data.data || [];
        const totalItems =
          (data && data.total) ||
          (Array.isArray(data) ? productList.length : 0);

        setProducts(productList);
        setTotalPages(
          Math.max(1, Math.ceil(Number(totalItems) / Number(queryParams.limit)))
        );
      } catch (err) {
        console.error("Error fetching products:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [queryParams]);

  const toggleDropdown = (name) =>
    setOpenDropdown(openDropdown === name ? null : name);

  const handleFilterSelect = (type, value, label) => {
    setQueryParams((prev) => ({ ...prev, [type]: value, page: 1 }));

    if (type === "categoryId")
      setLabels((prev) => ({ ...prev, category: label }));
    if (type === "brand") setLabels((prev) => ({ ...prev, brand: label }));
    if (type === "sort") setLabels((prev) => ({ ...prev, sort: label }));

    setOpenDropdown(null);
  };

  const handlePriceSelect = (range) => {
    setQueryParams((prev) => ({
      ...prev,
      minPrice: range.min,
      maxPrice: range.max,
      page: 1,
    }));
    setLabels((prev) => ({ ...prev, price: range.label }));
    setOpenDropdown(null);
  };

  const clearFilters = () => {
    setQueryParams({
      page: 1,
      limit: 12,
      categoryId: "",
      brand: "",
      minPrice: "",
      maxPrice: "",
      search: "",
      sort: "newest",
    });
    setLabels({
      category: "Category",
      brand: "Brand",
      price: "Price Range",
      sort: "Newest Arrivals",
    });
  };

  const formatRupiah = (num) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num);

  // Helper Gambar
  const getImageUrl = (img) => {
    if (!img) return "https://placehold.co/400x400?text=No+Image";
    if (img.startsWith("http")) return img;
    return `http://localhost:3000/uploads/products/${img}`;
  };

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      <div className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <div className="text-sm text-gray-500 mb-1">Home / Shop</div>
          <h1 className="text-3xl font-bold text-gray-900">
            {queryParams.search
              ? `Results for "${queryParams.search}"`
              : labels.category !== "Category"
              ? `${labels.category} Products`
              : "Shop All Products"}
          </h1>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center gap-3 mb-8 pb-4 border-b border-gray-100 relative z-20">
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="relative">
              <button
                onClick={() => toggleDropdown("category")}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium border transition-all
                ${
                  queryParams.categoryId
                    ? "bg-pink-50 border-pink-300 text-pink-700"
                    : "bg-white border-gray-200 text-gray-700 hover:border-gray-300"
                }`}
              >
                {labels.category}{" "}
                <ChevronDown
                  size={16}
                  className={`transition-transform ${
                    openDropdown === "category" ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openDropdown === "category" && (
                <div className="absolute top-full left-0 mt-2 w-56 bg-white border border-gray-100 rounded-xl shadow-xl z-50 py-2">
                  <button
                    onClick={() =>
                      handleFilterSelect("categoryId", "", "Category")
                    }
                    className="w-full text-left px-4 py-2.5 hover:bg-gray-50 text-sm font-medium text-gray-500"
                  >
                    All Categories
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() =>
                        handleFilterSelect("categoryId", cat.id, cat.name)
                      }
                      className="w-full text-left px-4 py-2.5 hover:bg-pink-50 text-sm text-gray-700 hover:text-pink-700"
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => toggleDropdown("price")}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium border transition-all ${
                  queryParams.minPrice
                    ? "bg-pink-50 border-pink-300 text-pink-700"
                    : "bg-white border-gray-200 text-gray-700 hover:border-gray-300"
                }`}
              >
                {labels.price} <ChevronDown size={16} />
              </button>
              {openDropdown === "price" && (
                <div className="absolute top-full left-0 mt-2 w-60 bg-white border border-gray-100 rounded-xl shadow-xl z-50 py-2">
                  <button
                    onClick={() => {
                      setQueryParams((prev) => ({
                        ...prev,
                        minPrice: "",
                        maxPrice: "",
                      }));
                      setLabels((prev) => ({ ...prev, price: "Price Range" }));
                      setOpenDropdown(null);
                    }}
                    className="w-full text-left px-4 py-2.5 hover:bg-gray-50 text-sm font-medium text-gray-500"
                  >
                    All Prices
                  </button>
                  {priceRanges.map((range, idx) => (
                    <button
                      key={idx}
                      onClick={() => handlePriceSelect(range)}
                      className="w-full text-left px-4 py-2.5 hover:bg-pink-50 text-sm text-gray-700 hover:text-pink-700"
                    >
                      {range.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => toggleDropdown("brand")}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium border transition-all ${
                  queryParams.brand
                    ? "bg-pink-50 border-pink-300 text-pink-700"
                    : "bg-white border-gray-200 text-gray-700 hover:border-gray-300"
                }`}
              >
                {labels.brand} <ChevronDown size={16} />
              </button>
              {openDropdown === "brand" && (
                <div className="absolute top-full left-0 mt-2 w-56 bg-white border border-gray-100 rounded-xl shadow-xl z-50 py-2 max-h-64 overflow-y-auto">
                  <button
                    onClick={() => handleFilterSelect("brand", "", "Brand")}
                    className="w-full text-left px-4 py-2.5 hover:bg-gray-50 text-sm font-medium text-gray-500"
                  >
                    All Brands
                  </button>
                  {brands.map((b, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleFilterSelect("brand", b, b)}
                      className="w-full text-left px-4 py-2.5 hover:bg-pink-50 text-sm text-gray-700 hover:text-pink-700 capitalize"
                    >
                      {b}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {(queryParams.categoryId ||
              queryParams.brand ||
              queryParams.minPrice ||
              queryParams.search) && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 text-sm font-bold text-red-500 hover:text-red-700 px-2"
              >
                <X size={14} /> Clear
              </button>
            )}
          </div>

          <div className="relative z-20 w-full md:w-auto flex justify-end">
            <button
              onClick={() => toggleDropdown("sort")}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium bg-gray-50 text-gray-700 hover:bg-gray-100 transition-colors"
            >
              <ArrowUpDown size={16} /> {labels.sort}
            </button>
            {openDropdown === "sort" && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-gray-100 rounded-xl shadow-xl z-50 py-2">
                <button
                  onClick={() =>
                    handleFilterSelect("sort", "newest", "Newest Arrivals")
                  }
                  className="w-full text-left px-4 py-2.5 hover:bg-pink-50 text-sm text-gray-700"
                >
                  Newest Arrivals
                </button>
                <button
                  onClick={() =>
                    handleFilterSelect(
                      "sort",
                      "price_asc",
                      "Price: Low to High"
                    )
                  }
                  className="w-full text-left px-4 py-2.5 hover:bg-pink-50 text-sm text-gray-700"
                >
                  Price: Low to High
                </button>
                <button
                  onClick={() =>
                    handleFilterSelect(
                      "sort",
                      "price_desc",
                      "Price: High to Low"
                    )
                  }
                  className="w-full text-left px-4 py-2.5 hover:bg-pink-50 text-sm text-gray-700"
                >
                  Price: High to Low
                </button>
                <button
                  onClick={() =>
                    handleFilterSelect("sort", "name_asc", "Name: A - Z")
                  }
                  className="w-full text-left px-4 py-2.5 hover:bg-pink-50 text-sm text-gray-700"
                >
                  Name: A - Z
                </button>
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-gray-100 h-64 rounded-xl"></div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-gray-50 rounded-2xl">
            <p className="text-gray-500">No products found.</p>
            <button
              onClick={clearFilters}
              className="text-pink-600 font-bold mt-2 hover:underline"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-10">
            {products.map((item) => (
              <ProductCard
                key={item.id}
                id={item.id}
                name={item.name}
                brand={item.brand || "Lumina"}
                category={item.category?.name || "Beauty"}
                price={formatRupiah(item.price)}
                image={getImageUrl(item.images?.[0]?.url)}
              />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-4 mt-8">
            <button
              onClick={() =>
                setQueryParams((p) => ({
                  ...p,
                  page: Math.max(1, Number(p.page) - 1),
                }))
              }
              disabled={Number(queryParams.page) <= 1}
              className="p-2 rounded-full border hover:bg-gray-100 disabled:opacity-50"
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="text-sm text-gray-600">
              Page {queryParams.page} of {totalPages}
            </span>

            <button
              onClick={() =>
                setQueryParams((p) => ({
                  ...p,
                  page: Math.min(totalPages, Number(p.page) + 1),
                }))
              }
              disabled={Number(queryParams.page) >= totalPages}
              className="p-2 rounded-full border hover:bg-gray-100 disabled:opacity-50"
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Shop;
