import React from "react";

const ProductCard = ({ imageUrl, productName, price, addToCart }) => {
  return (
    <div className="flex flex-col items-center p-6 bg-white border rounded-xl shadow-lg hover:shadow-2xl transition-shadow duration-300">
      <div className="flex items-center justify-center w-full h-64 bg-gray-100 rounded-lg overflow-hidden">
        <img
          src={imageUrl}
          alt={productName}
          className="object-contain w-full h-full"
        />
      </div>
      <div className="mt-4 text-center">
        <h2 className="text-2xl font-bold text-indigo-700">{productName}</h2>
      </div>
      <div className="mt-2">
        <span className="text-lg font-semibold text-purple-700">Rs {price}.00</span>
      </div>
      <button
        className="px-6 py-2 mt-6 text-lg font-semibold text-white bg-gradient-to-r from-blue-500 to-purple-600 rounded-full shadow hover:scale-105 transition-transform duration-200"
        onClick={addToCart}
      >
        Add to Cart
      </button>
    </div>
  );
};

export default ProductCard;
