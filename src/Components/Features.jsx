import React, { useState } from 'react';
import { FaHeart, FaBed, FaBath, FaExpand, FaComment, FaCheck, FaTimes } from 'react-icons/fa';
import { Link } from 'react-router';

import { getFeaturedProperties } from '@/features/browser/api/localApi';
import useFavorites from '@/features/favorites/store';
import { formatArea, formatPrice, formatRent } from '@/lib/format';

const BADGE_COLORS = {
  premium: 'bg-purple-500',
  primum: 'bg-purple-500',
  featured: 'bg-blue-500',
  new: 'bg-green-500',
};

const BADGE_PRICE_COLORS = {
  premium: 'text-purple-600',
  primum: 'text-purple-600',
  featured: 'text-blue-600',
  new: 'text-green-600',
};

const Features = () => {
  const [toasts, setToasts] = useState([]);

  const favoriteIds = useFavorites((s) => s.ids);
  const toggleFavorite = useFavorites((s) => s.toggle);

  // Real listings from db.json, newest first.
  const properties = getFeaturedProperties(3);

  const showToast = (message, type = 'success') => {
    const id = Date.now();
    const toast = { id, message, type };

    setToasts((prev) => [...prev, toast]);

    // Auto remove after 3 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  const toggleLike = (property) => {
    const saved = toggleFavorite(property.id);
    showToast(
      saved
        ? `"${property.title}" added to favorites`
        : `"${property.title}" removed from favorites`,
      saved ? 'success' : 'info'
    );
  };

  const ToastContainer = () => (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`
            flex items-center gap-3 p-4 rounded-lg shadow-lg backdrop-blur-sm
            transform transition-all duration-300 ease-in-out
            animate-slide-in-right max-w-sm
            ${toast.type === 'success'
              ? 'bg-green-500/90 text-white border border-green-400/50'
              : 'bg-blue-500/90 text-white border border-blue-400/50'
            }
          `}
          style={{
            animation: 'slideInRight 0.3s ease-out'
          }}
        >
          <div className="flex-shrink-0">
            {toast.type === 'success' ? (
              <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                <FaCheck className="text-sm" />
              </div>
            ) : (
              <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                <FaHeart className="text-sm" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium leading-relaxed">
              {toast.message}
            </p>
          </div>

          <button
            onClick={() => removeToast(toast.id)}
            className="flex-shrink-0 w-6 h-6 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
          >
            <FaTimes className="text-xs" />
          </button>
        </div>
      ))}
    </div>
  );

  return (
    <>
      <style>{`
        @keyframes slideInRight {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        .animate-slide-in-right {
          animation: slideInRight 0.3s ease-out;
        }
      `}</style>

      <div className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Featured Properties
            </h2>
            <p className="text-gray-600 text-lg">
              Handpicked properties, each with photos, price and full details
            </p>
          </div>

          {/* Properties Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {properties.map((property) => {
              const isRent = property.status === 'FOR_RENT';
              const badgeKey = String(property.badge || '').toLowerCase();
              const isLiked = favoriteIds.includes(String(property.id));

              return (
                <div
                  key={property.id}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-105 hover:-translate-y-1"
                >
                  {/* Image Container */}
                  <div className="relative">
                    <Link to={`/product-details/${property.id}`}>
                      <img
                        src={property.images?.[0] || '/Background1.png'}
                        alt={property.title}
                        className="w-full h-64 object-cover"
                        loading="lazy"
                      />
                    </Link>

                    {/* Badge */}
                    {property.badge && (
                      <div className={`absolute top-4 left-4 ${BADGE_COLORS[badgeKey] || 'bg-blue-500'} text-white px-3 py-1 rounded-full text-sm font-medium capitalize`}>
                        {property.badge}
                      </div>
                    )}

                    {/* Heart Icon */}
                    <button
                      type="button"
                      aria-label={isLiked ? `Remove ${property.title} from favorites` : `Save ${property.title} to favorites`}
                      aria-pressed={isLiked}
                      className="absolute top-4 right-4 bg-white rounded-full p-2 shadow-md hover:bg-gray-50 cursor-pointer transition-all duration-200 hover:scale-110 active:scale-95"
                      onClick={() => toggleLike(property)}
                    >
                      <FaHeart
                        className={`transition-all duration-200 ${isLiked ? 'text-red-500 scale-110' : 'text-gray-400 hover:text-red-300'}`}
                        style={{
                          filter: isLiked
                            ? 'drop-shadow(0 0 8px rgba(239, 68, 68, 0.5))'
                            : 'none'
                        }}
                      />
                    </button>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    {/* Title */}
                    <h3 className="text-xl font-bold text-gray-900 mb-3">
                      <Link
                        to={`/product-details/${property.id}`}
                        className="hover:text-indigo-600 transition-colors"
                      >
                        {property.title}
                      </Link>
                    </h3>

                    {/* Property Details */}
                    <div className="flex items-center gap-4 text-gray-600 mb-4">
                      <div className="flex items-center gap-1">
                        <FaBed className="text-sm" />
                        <span className="text-sm">{property.bedrooms} Bed</span>
                      </div>
                      <span className="text-gray-300">•</span>
                      <div className="flex items-center gap-1">
                        <FaBath className="text-sm" />
                        <span className="text-sm">{property.bathrooms} Bath</span>
                      </div>
                      <span className="text-gray-300">•</span>
                      <div className="flex items-center gap-1">
                        <FaExpand className="text-sm" />
                        <span className="text-sm">{formatArea(property.area_sqm)}</span>
                      </div>
                    </div>

                    {/* Price and Button */}
                    <div className="flex items-center justify-between gap-3">
                      <div className={`text-xl font-bold ${BADGE_PRICE_COLORS[badgeKey] || 'text-blue-600'}`}>
                        {isRent
                          ? formatRent(property.price, property.currency)
                          : formatPrice(property.price, property.currency)}
                      </div>
                      <Link to={`/product-details/${property.id}`}>
                        <button
                          type="button"
                          className={`${BADGE_COLORS[badgeKey] || 'bg-blue-500'} text-white px-5 py-2 rounded-lg font-medium transition-all duration-200 hover:scale-105 active:scale-95 hover:shadow-md cursor-pointer`}
                        >
                          View Details
                        </button>
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Floating Chat Button */}
          <Link to="chatbot">
            <div className="fixed bottom-8 right-8 z-10">
              <div
                className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4 rounded-full shadow-lg cursor-pointer transition-all duration-200 hover:scale-110 hover:shadow-xl active:scale-95"
              >
                <FaComment className="text-xl" />
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* Toast Notifications */}
      <ToastContainer />
    </>
  );
};

export default Features;
