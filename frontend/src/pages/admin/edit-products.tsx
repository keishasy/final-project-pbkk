import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  UploadCloud,
  Save,
  X,
  Image as ImageIcon,
  ChevronDown,
} from "lucide-react";
import api from "../../api/axios";

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [categories, setCategories] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    brand: "",
    price: "",
    stock: "",
    categoryId: "",
  });

  const [existingImages, setExistingImages] = useState([]);
  const [newImageFile, setNewImageFile] = useState(null);
  const [previewNew, setPreviewNew] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const catRes = await api.get("/categories");
        setCategories(catRes.data);

        const prodRes = await api.get(`/products/${id}`);
        const product = prodRes.data;

        setFormData({
          name: product.name,
          description: product.description,
          brand: product.brand || "",
          price: product.price,
          stock: product.stock,
          categoryId: product.categoryId?.toString() || "",
        });

        setExistingImages(product.images || []);
      } catch (err) {
        console.error("Gagal load data:", err);
        navigate("/admin/products");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewImageFile(file);
      setPreviewNew(URL.createObjectURL(file));
    }
  };

  const handleDeleteExistingImage = async (imageId) => {
    if (!window.confirm("Delete this image permanently?")) return;

    try {
      await api.delete(`/products/images/${imageId}`);
      setExistingImages((prev) => prev.filter((img) => img.id !== imageId));
    } catch (error) {
      console.error("Gagal hapus gambar:", error);
      alert("Failed to delete image.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const productPayload = {
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock),
        categoryId: Number(formData.categoryId),
      };

      await api.patch(`/products/${id}`, productPayload);

      if (newImageFile) {
        const dataImage = new FormData();
        dataImage.append("image", newImageFile);

        await api.post(`/products/${id}/images`, dataImage, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      alert("Product updated successfully!");
      navigate("/admin/products");
    } catch (error) {
      console.error("Update failed:", error);
      alert("Failed to update product.");
    } finally {
      setSaving(false);
    }
  };

  const getImageUrl = (url) => {
    if (url.startsWith("http")) return url;
    return `http://localhost:3000/uploads/products/${url}`;
  };

  if (loading)
    return (
      <div className="p-10 text-center text-gray-500">
        Loading product data...
      </div>
    );

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-pink-500">
            Products
          </p>

          <h2 className="mt-1 text-3xl font-extrabold text-gray-900">
            Edit Product
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Update product details and manage its images.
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
              General Information
            </h3>

            <div className="space-y-5">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Product Name
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:border-[#DB2777] focus:bg-white focus:outline-none transition-all"
                  placeholder="Enter product name"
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
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full resize-none rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:border-[#DB2777] focus:bg-white focus:outline-none transition-all"
                  placeholder="Describe product details, texture, or ingredients..."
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
                      className="w-full appearance-none rounded-lg border border-gray-200 bg-gray-50 px-4 pr-10 py-2.5 text-sm focus:border-[#DB2777] focus:bg-white focus:outline-none transition-all"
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
                    value={formData.brand}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:border-[#DB2777] focus:bg-white focus:outline-none transition-all"
                    placeholder="Brand name"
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
                      value={formData.price}
                      onChange={handleChange}
                      className="w-full border-0 bg-transparent px-0 py-2.5 text-sm focus:outline-none"
                      placeholder="0"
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
                    value={formData.stock}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:border-[#DB2777] focus:bg-white focus:outline-none transition-all"
                    placeholder="Enter stock amount"
                  />
                </div>
              </div>
            </div>

            <div className="mt-8 flex items-center justify-end gap-3 border-t border-gray-50 pt-6">
              <button
                type="button"
                onClick={() => navigate("/admin/products")}
                className="px-6 py-2.5 rounded-lg text-sm font-bold text-gray-500 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-[#DB2777] px-8 py-2.5 text-sm font-bold text-white shadow-lg transition-all hover:bg-pink-700 hover:shadow-pink-500/30 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {saving ? (
                  "Saving..."
                ) : (
                  <>
                    <Save size={18} />
                    Update Product
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h3 className="mb-2 flex items-center gap-2 text-base font-bold text-gray-800">
              <ImageIcon size={18} />
              Existing Images
            </h3>
            <p className="mb-4 text-xs text-gray-400">
              These images are currently displayed on the product page.
            </p>

            {existingImages.length === 0 ? (
              <p className="text-sm italic text-gray-400">No images yet.</p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {existingImages.map((img) => (
                  <div
                    key={img.id}
                    className="group relative aspect-square overflow-hidden rounded-lg border border-gray-200"
                  >
                    <img
                      src={getImageUrl(img.url)}
                      alt="Product"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleDeleteExistingImage(img.id)}
                      className="absolute top-1 right-1 rounded-full bg-red-500 p-1 text-white opacity-0 transition-opacity hover:bg-red-600 group-hover:opacity-100"
                      title="Delete image"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h3 className="mb-2 text-base font-bold text-gray-800">
              Add New Image
            </h3>
            <p className="mb-4 text-xs text-gray-400">
              Upload an additional image for this product.
            </p>

            <div className="relative mb-3 flex h-52 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-4 text-center transition-colors hover:border-[#DB2777] hover:bg-pink-50">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />

              {previewNew ? (
                <img
                  src={previewNew}
                  alt="New Preview"
                  className="h-full w-full rounded-lg object-contain"
                />
              ) : (
                <>
                  <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#DB2777] shadow-sm">
                    <UploadCloud size={20} />
                  </div>
                  <p className="text-sm font-semibold text-gray-700">
                    Click to upload
                  </p>
                  <p className="text-xs text-gray-400">JPG, PNG. Max 2 MB.</p>
                </>
              )}
            </div>

            {previewNew && (
              <button
                type="button"
                onClick={() => {
                  setNewImageFile(null);
                  setPreviewNew(null);
                }}
                className="w-full text-center text-xs font-medium text-red-500 underline"
              >
                Cancel upload
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default EditProduct;
