import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { UploadCloud, Save, X, Trash2, ChevronDown } from "lucide-react";
import api from "../../api/axios";

const AddProduct = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    brand: "",
    price: "",
    stock: "",
    categoryId: "",
  });

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);

  useEffect(() => {
    const getCategories = async () => {
      try {
        const res = await api.get("/categories");
        setCategories(res.data);
      } catch (err) {
        console.error("Gagal load kategori", err);
      }
    };
    getCategories();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files);

    setSelectedFiles((prev) => [...prev, ...files]);
    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setPreviews((prev) => [...prev, ...newPreviews]);
  };

  const removeImage = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        brand: formData.brand,
        price: Number(formData.price),
        stock: Number(formData.stock),
        categoryId: Number(formData.categoryId),
      };

      const productRes = await api.post("/products", payload);
      const newProductId = productRes.data.id;

      if (selectedFiles.length > 0 && newProductId) {
        await Promise.all(
          selectedFiles.map(async (file) => {
            const formDataImage = new FormData();
            formDataImage.append("image", file);

            await api.post(`/products/${newProductId}/images`, formDataImage, {
              headers: { "Content-Type": "multipart/form-data" },
            });
          })
        );
      }

      alert("Product & images uploaded successfully!");
      navigate("/admin/products");
    } catch (error) {
      console.error("Error submit:", error);
      alert("Failed to create product. See console for details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] uppercase text-pink-500">
            Products
          </p>
          <h2 className="mt-1 text-3xl font-extrabold text-gray-900">
            Add New Product
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Create a new item for your Lumina beauty catalog.
          </p>
        </div>

        <button
          onClick={() => navigate("/admin/products")}
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-400 shadow-sm hover:text-gray-700 hover:border-gray-300 transition"
        >
          <X size={20} />
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-8 lg:grid-cols-2"
      >
        <div className="space-y-6">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h3 className="mb-4 border-b border-gray-50 pb-3 text-base font-bold text-gray-800">
              Product Details
            </h3>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Product Name
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#DB2777] transition-all"
                  placeholder="Enter product name"
                  onChange={handleChange}
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  name="description"
                  required
                  rows={4}
                  className="w-full resize-none rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#DB2777] transition-all"
                  placeholder="Describe product details, texture, or ingredients."
                  onChange={handleChange}
                />
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Category
                  </label>
                  <div className="relative">
                    <select
                      name="categoryId"
                      required
                      value={formData.categoryId}
                      onChange={handleChange}
                      className="w-full appearance-none rounded-lg border border-gray-200 bg-gray-50 px-4 pr-10 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#DB2777] transition-all"
                    >
                      <option value="" disabled>
                        Select category
                      </option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400">
                      <ChevronDown size={16} />
                    </span>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Brand
                  </label>
                  <input
                    type="text"
                    name="brand"
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#DB2777] transition-all"
                    placeholder="Brand name"
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Price
                  </label>
                  <div className="flex items-center rounded-lg border border-gray-200 bg-gray-50 px-3 focus-within:border-[#DB2777] focus-within:bg-white transition-all">
                    <span className="mr-2 text-sm text-gray-400">Rp</span>
                    <input
                      type="number"
                      name="price"
                      required
                      className="w-full border-0 bg-transparent px-0 py-2.5 text-sm focus:outline-none"
                      placeholder="0"
                      onChange={handleChange}
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    name="stock"
                    required
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:bg-white focus:outline-none focus:border-[#DB2777] transition-all"
                    placeholder="Enter stock amount"
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h3 className="mb-1 text-base font-bold text-gray-800">
              Product Images
            </h3>
            <p className="mb-4 text-xs text-gray-400">
              Upload clear photos. Recommended: 1:1 ratio, max 2 MB each.
            </p>

            <div className="relative mb-4 flex h-64 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-center transition-colors hover:border-[#DB2777] hover:bg-pink-50">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#DB2777] shadow-sm">
                <UploadCloud size={20} />
              </div>
              <p className="text-sm font-semibold text-gray-700">
                Click to upload
              </p>
              <p className="text-xs text-gray-400">
                You can select multiple images at once.
              </p>
            </div>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {previews.map((src, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 rounded-lg border border-gray-100 bg-white p-2"
                >
                  <img
                    src={src}
                    alt="Preview"
                    className="h-12 w-12 rounded-md object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs text-gray-600">
                      {selectedFiles[idx]?.name}
                    </p>
                    <p className="text-[10px] text-gray-400">
                      {(selectedFiles[idx]?.size / 1024).toFixed(0)} KB
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="rounded-md p-1.5 text-gray-400 transition hover:bg-red-50 hover:text-red-500"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}

              {previews.length === 0 && (
                <p className="py-4 text-center text-sm italic text-gray-400">
                  No images selected
                </p>
              )}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate("/admin/products")}
              className="flex-1 rounded-xl bg-gray-100 py-3 text-sm font-bold text-gray-600 transition-colors hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-[2] inline-flex items-center justify-center gap-2 rounded-xl bg-[#DB2777] py-3 text-sm font-bold text-white shadow-lg transition-all hover:bg-pink-700 hover:shadow-pink-500/30 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? (
                "Saving..."
              ) : (
                <>
                  <Save size={18} />
                  Publish Product
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AddProduct;
