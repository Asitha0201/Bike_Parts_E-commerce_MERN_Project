import React, { useState, useEffect } from "react";
import axios from "axios";
import ProductCard from "../components/ProductCard";

const OnlineBuyPage = ({ cartItems, setCartItems }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    currentPage: 0,
    totalPages: 0,
    pageSize: 5,
    totalItems: 0,
    hasNext: false,
    hasPrevious: false,
  });
  const [sortBy, setSortBy] = useState("itemId");
  const [sortDirection, setSortDirection] = useState("asc");

  const fetchProducts = async (
    page = 0,
    size = 5,
    sort = "itemId",
    direction = "asc"
  ) => {
    setLoading(true);
    try {
      const response = await axios.get(
        "http://localhost:8081/api/v1/item/item-list",
        {
          params: {
            page: page,
            size: size,
            sortBy: sort,
            sortDirection: direction,
          },
        }
      );

      if (response.data.code === 200) {
        const data = response.data.data;
        setProducts(data.content || []);
        setPagination({
          currentPage: data.currentPage ?? page,
          totalPages: data.totalPages ?? 1,
          pageSize: data.size ?? size,
          totalItems: data.totalElements ?? 0,
          hasNext: data.currentPage < data.totalPages - 1,
          hasPrevious: data.currentPage > 0,
        });
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const addToCart = (product) => {
    const existingItem = cartItems.find(
      (item) => item.itemId === product.itemId
    );
    if (existingItem) {
      setCartItems(
        cartItems.map((item) =>
          item.itemId === product.itemId
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCartItems([...cartItems, { ...product, quantity: 1 }]);
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 0 && newPage < pagination.totalPages) {
      fetchProducts(newPage, pagination.pageSize, sortBy, sortDirection);
    }
  };

  const handleSortChange = (newSortBy, newDirection) => {
    setSortBy(newSortBy);
    setSortDirection(newDirection);
    fetchProducts(0, pagination.pageSize, newSortBy, newDirection);
  };

  const handlePageSizeChange = (newSize) => {
    fetchProducts(0, newSize, sortBy, sortDirection);
  };

  return (
    <div className="relative min-h-screen bg-gray-50">
      {/* SVG Art Background */}
      <div className="absolute inset-0 pointer-events-none -z-10">
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 1440 800"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          <circle cx="200" cy="200" r="120" fill="#e0e7ff" opacity="0.4" />
          <circle cx="1200" cy="600" r="100" fill="#c7d2fe" opacity="0.3" />
          <rect
            x="900"
            y="100"
            width="180"
            height="80"
            rx="40"
            fill="#f3f4f6"
            opacity="0.5"
          />
          <rect
            x="300"
            y="600"
            width="120"
            height="60"
            rx="30"
            fill="#e0e7ff"
            opacity="0.3"
          />
        </svg>
      </div>
      <div className="relative p-8 max-w-7xl mx-auto">
        <div className="mb-6 text-center">
          <h1 className="text-4xl font-extrabold text-indigo-700 drop-shadow-lg">
            Online Buy
          </h1>
          <p className="mt-2 text-gray-600">
            Showing {products.length} of {pagination.totalItems} products
          </p>
        </div>
        {/* Controls Section */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 bg-white/90 rounded-xl shadow p-4 border border-blue-100">
          {/* Sort Controls */}
          <div className="flex items-center gap-4">
            <label className="font-medium text-indigo-700">Sort by:</label>
            <select
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value, sortDirection)}
              className="px-3 py-2 border border-indigo-200 rounded focus:ring-2 focus:ring-blue-400"
            >
              <option value="itemId">ID</option>
              <option value="itemName">Name</option>
              <option value="itemPrice">Price</option>
              <option value="stockQuantity">Stock</option>
            </select>

            <select
              value={sortDirection}
              onChange={(e) => handleSortChange(sortBy, e.target.value)}
              className="px-3 py-2 border border-indigo-200 rounded focus:ring-2 focus:ring-purple-400"
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>
          </div>

          {/* Page Size Controls */}
          <div className="flex items-center gap-2">
            <label className="font-medium text-indigo-700">Items per page:</label>
            <select
              value={pagination.pageSize}
              onChange={(e) => handlePageSizeChange(parseInt(e.target.value))}
              className="px-3 py-2 border border-indigo-200 rounded focus:ring-2 focus:ring-blue-400"
            >
              <option value={2}>2</option>
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={15}>15</option>
            </select>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="py-8 text-center">
            <div className="inline-block w-8 h-8 border-b-2 border-blue-600 rounded-full animate-spin"></div>
            <p className="mt-2 text-gray-600">Loading products...</p>
          </div>
        )}

        {/* Products Grid */}
        {!loading && (
          <div className="grid grid-cols-1 gap-6 mt-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((item) => (
              <ProductCard
                key={item.itemId}
                imageUrl={item.imageUrl}
                productName={item.itemName}
                price={item.itemPrice}
                addToCart={() => addToCart(item)}
                stockQuantity={item.stockQuantity}
              />
            ))}
          </div>
        )}

        {/* No Products Message */}
        {!loading && products.length === 0 && (
          <div className="py-8 text-center">
            <p className="text-lg text-gray-600">No products found.</p>
          </div>
        )}

        {/* Pagination Controls */}
        {!loading && pagination.totalItems > pagination.pageSize && (
          <div className="flex flex-col items-center mt-8 space-y-4">
            <div className="text-sm text-gray-600">
              Page {pagination.currentPage + 1} of{" "}
              {Math.max(1, pagination.totalPages)}
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handlePageChange(0)}
                disabled={pagination.currentPage === 0}
                className={`px-3 py-2 rounded-full font-semibold ${
                  pagination.currentPage === 0
                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:scale-105"
                }`}
              >
                First
              </button>
              <button
                onClick={() => handlePageChange(pagination.currentPage - 1)}
                disabled={pagination.currentPage === 0}
                className={`px-3 py-2 rounded-full font-semibold ${
                  pagination.currentPage === 0
                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:scale-105"
                }`}
              >
                Previous
              </button>
              {Array.from(
                { length: Math.min(5, Math.max(1, pagination.totalPages)) },
                (_, i) => {
                  const startPage = Math.max(0, pagination.currentPage - 2);
                  const pageNum = startPage + i;
                  const totalPages = Math.max(1, pagination.totalPages);

                  if (pageNum >= totalPages) return null;

                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`px-3 py-2 rounded-full font-semibold ${
                        pageNum === pagination.currentPage
                          ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white"
                          : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                      }`}
                    >
                      {pageNum + 1}
                    </button>
                  );
                }
              )}
              <button
                onClick={() => handlePageChange(pagination.currentPage + 1)}
                disabled={pagination.currentPage >= pagination.totalPages - 1}
                className={`px-3 py-2 rounded-full font-semibold ${
                  pagination.currentPage >= pagination.totalPages - 1
                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:scale-105"
                }`}
              >
                Next
              </button>
              <button
                onClick={() =>
                  handlePageChange(Math.max(0, pagination.totalPages - 1))
                }
                disabled={pagination.currentPage >= pagination.totalPages - 1}
                className={`px-3 py-2 rounded-full font-semibold ${
                  pagination.currentPage >= pagination.totalPages - 1
                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:scale-105"
                }`}
              >
                Last
              </button>
            </div>
            {/* Mobile Pagination */}
            <div className="flex items-center space-x-2 md:hidden">
              <button
                onClick={() => handlePageChange(pagination.currentPage - 1)}
                disabled={pagination.currentPage === 0}
                className={`px-4 py-2 rounded-full font-semibold ${
                  pagination.currentPage === 0
                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:scale-105"
                }`}
              >
                ← Prev
              </button>
              <span className="px-4 py-2 bg-gray-100 rounded-full font-semibold">
                {pagination.currentPage + 1} / {Math.max(1, pagination.totalPages)}
              </span>
              <button
                onClick={() => handlePageChange(pagination.currentPage + 1)}
                disabled={pagination.currentPage >= pagination.totalPages - 1}
                className={`px-4 py-2 rounded-full font-semibold ${
                  pagination.currentPage >= pagination.totalPages - 1
                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:scale-105"
                }`}
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OnlineBuyPage;
