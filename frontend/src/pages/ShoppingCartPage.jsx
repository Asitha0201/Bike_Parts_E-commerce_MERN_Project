import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext";

const ShoppingCartPage = ({
  setCartTotal,
  cartItems,
  onRemoveItem,
  onEmptyCart,
  onIncrementItem,
  onDecrementItem,
}) => {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const calculateTotal = () => {
    return cartItems.reduce(
      (acc, item) => acc + (item.itemPrice || 0) * (item.quantity || 0),
      0
    );
  };

  const total = calculateTotal();
  const shipping = total > 0 ? 480 : 0;
  const grandTotal = total + shipping;

  const handleCheckout = () => {
    if (!isLoggedIn) {
      alert("Please log in before checking out");
      navigate("/login");
    } else {
      setCartTotal({ total, shipping, grandTotal });
      navigate("/checkout");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 relative">
      {/* Light SVG Art Background */}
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
      <div className="relative w-full max-w-7xl mx-auto p-12 space-y-10 bg-white/95 rounded-2xl shadow-xl backdrop-blur-md border border-blue-100">
        <h1 className="mb-10 text-5xl font-extrabold text-center text-indigo-700 drop-shadow-lg">
          Shopping Cart
        </h1>
        <div className="flex flex-col lg:flex-row gap-12">
          <div className="w-full lg:w-2/3 p-8 bg-white rounded-xl shadow border border-blue-100">
            <h2 className="mb-6 text-2xl font-bold text-indigo-700">
              Shopping Cart [ Items: {cartItems.length} ]
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-blue-50">
                    <th className="p-3 border">#</th>
                    <th className="p-3 border">Product</th>
                    <th className="p-3 border">Qty</th>
                    <th className="p-3 border">Price</th>
                    <th className="p-3 border">Subtotal</th>
                    <th className="p-3 border">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {cartItems.map((item, index) => (
                    <tr key={item.itemId} className="hover:bg-blue-50">
                      <td className="p-3 border">{index + 1}</td>
                      <td className="p-3 border">
                        <div className="flex items-center">
                          <img
                            src={item.imageUrl}
                            alt={item.itemName}
                            className="w-20 h-20 mr-6 rounded-lg border"
                          />
                          <span className="font-semibold text-indigo-700">
                            {item.itemName}
                          </span>
                        </div>
                      </td>
                      <td className="p-3 border">
                        <div className="flex items-center justify-center">
                          <button
                            className="px-3 py-1 text-white bg-blue-500 rounded-full font-bold hover:scale-105"
                            onClick={() => onIncrementItem(item.itemId)}
                          >
                            +
                          </button>
                          <span className="mx-3">{item.quantity}</span>
                          <button
                            className="px-3 py-1 text-white bg-blue-500 rounded-full font-bold hover:scale-105"
                            onClick={() => onDecrementItem(item.itemId)}
                            disabled={item.quantity <= 1}
                          >
                            -
                          </button>
                        </div>
                      </td>
                      <td className="p-3 border text-blue-700 font-semibold">
                        Rs{" "}
                        {item.itemPrice ? item.itemPrice.toFixed(2) : "N/A"}
                      </td>
                      <td className="p-3 border text-indigo-700 font-semibold">
                        Rs{" "}
                        {item.itemPrice && item.quantity
                          ? (item.itemPrice * item.quantity).toFixed(2)
                          : "N/A"}
                      </td>
                      <td className="p-3 border">
                        <button
                          className="px-4 py-1 text-white bg-red-500 rounded-full font-bold hover:bg-red-600"
                          onClick={() => onRemoveItem(item.itemId)}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              className="px-8 py-3 mt-8 text-lg font-bold text-white bg-red-500 rounded-full shadow hover:scale-105 transition-transform"
              onClick={onEmptyCart}
            >
              Empty Cart
            </button>
          </div>
          <div className="w-full lg:w-1/3 p-8 bg-white rounded-xl shadow border border-blue-100">
            <h2 className="mb-6 text-2xl font-bold text-indigo-700">
              Order Summary
            </h2>
            <table className="w-full border-collapse mb-6">
              <tbody>
                <tr>
                  <td className="p-3 border">Total:</td>
                  <td className="p-3 border text-indigo-700 font-semibold">
                    Rs {total.toFixed(2)}
                  </td>
                </tr>
                <tr>
                  <td className="p-3 border">Shipping:</td>
                  <td className="p-3 border text-blue-700 font-semibold">
                    Rs {shipping.toFixed(2)}
                  </td>
                </tr>
                <tr>
                  <td className="p-3 font-bold border">Grand Total:</td>
                  <td className="p-3 font-bold border text-green-700">
                    Rs {grandTotal.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
            <button
              className="w-full px-8 py-4 text-lg font-bold text-white bg-blue-500 rounded-full shadow hover:scale-105 transition-transform"
              onClick={handleCheckout}
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShoppingCartPage;
