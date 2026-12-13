import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaMapMarkerAlt,
  FaBuilding,
  FaDollarSign,
  FaShoppingCart,
  FaKey,
  FaPlus,
  FaSearch,
} from "react-icons/fa";

// LOCAL COMPONENTS
import { useProductsFilters } from "@/features/browser";
import {
  getCities,
  getListingCount,
  getPropertyTypes,
} from "@/features/browser/api/localApi";
import { PRICE_RANGE_OPTIONS } from "../constants/Options";

const titleCase = (value) =>
  String(value)
    .toLowerCase()
    .replace(/(^|[\s-])\w/g, (match) => match.toUpperCase());

const Landing = () => {
  const navigate = useNavigate();
  const setStatus = useProductsFilters((s) => s.setStatus);
  const setSearch = useProductsFilters((s) => s.setSearch);
  const setFilters = useProductsFilters((s) => s.setFilters);
  const setPage = useProductsFilters((s) => s.setPage);

  const [location, setLocation] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [priceRange, setPriceRange] = useState("");

  const cities = getCities();
  const types = getPropertyTypes();
  const listingCount = getListingCount();

  const goToResults = (status, path) => {
    const option = PRICE_RANGE_OPTIONS.find(
      (item) => String(item.value.min) === priceRange
    );

    setStatus(status);
    setFilters({});
    setSearch({
      city_like: location || null,
      type: propertyType || null,
      price_gte: option ? option.value.min : null,
      price_lte: option && option.value.max !== "M10+" ? option.value.max : null,
    });
    setPage(1);
    navigate(path);
  };

  return (
    <>
      {/* Hero Section */}
      <div className="relative min-h-screen w-full bg-gradient-to-r from-[#667EEA] to-[#764BA2]">
        {/* Background Image Layer */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('/Background1.png')",
            opacity: 0.2,
          }}
        />

        {/* Scrim. The indigo end of the gradient leaves white body copy at
            about 3.7:1; a 30% darkening takes it past 4.5:1 without changing
            the palette or the photo. */}
        <div className="absolute inset-0 bg-slate-950/30" aria-hidden="true" />

        {/* Content Container */}
        <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 sm:px-6 lg:px-8 text-center">
          {/* Hero Text */}
          <div className="mb-8 sm:mb-12">
            <h1 className="text-white text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.15] mb-6 [text-wrap:balance]">
              <span className="block">Find Your Perfect Home</span>
              <span className="block text-white/85">Across Egypt</span>
            </h1>

            <p className="mx-auto max-w-3xl text-white text-base sm:text-lg md:text-xl leading-relaxed [text-wrap:balance] [text-shadow:0_1px_3px_rgba(23,15,60,0.55)]">
              Browse {listingCount} properties for sale and for rent in{" "}
              {cities.join(", ")}.{" "}
              <br className="hidden sm:block" />
              Photos, prices in EGP, maps and full details on every listing.
            </p>
          </div>

          {/* Search Box */}
          <div className="w-full max-w-6xl mx-auto">
            <form
              className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8"
              onSubmit={(event) => {
                event.preventDefault();
                goToResults("FOR_SALE", "/buy");
              }}
            >
              {/* Search Filters Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {/* Location */}
                <div className="flex items-center gap-3 bg-gray-100 px-4 py-3 rounded-lg hover:bg-gray-200 transition-colors">
                  <FaMapMarkerAlt className="text-gray-500 text-lg" />
                  <select
                    aria-label="Location"
                    className="bg-transparent outline-none text-gray-700 w-full font-medium"
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                  >
                    <option value="">All locations</option>
                    {cities.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Property Type */}
                <div className="flex items-center gap-3 bg-gray-100 px-4 py-3 rounded-lg hover:bg-gray-200 transition-colors">
                  <FaBuilding className="text-gray-500 text-lg" />
                  <select
                    aria-label="Property type"
                    className="bg-transparent outline-none text-gray-700 w-full font-medium"
                    value={propertyType}
                    onChange={(event) => setPropertyType(event.target.value)}
                  >
                    <option value="">All types</option>
                    {types.map((type) => (
                      <option key={type} value={type}>
                        {titleCase(type)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price Range */}
                <div className="flex items-center gap-3 bg-gray-100 px-4 py-3 rounded-lg hover:bg-gray-200 transition-colors">
                  <FaDollarSign className="text-gray-500 text-lg" />
                  <select
                    aria-label="Price range"
                    className="bg-transparent outline-none text-gray-700 w-full font-medium"
                    value={priceRange}
                    onChange={(event) => setPriceRange(event.target.value)}
                  >
                    <option value="">Any price</option>
                    {PRICE_RANGE_OPTIONS.map((option) => (
                      <option key={option.label} value={option.value.min}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Search Button */}
                <button
                  type="submit"
                  className="flex items-center justify-center gap-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-300 hover:scale-105 active:scale-95 shadow-lg"
                >
                  <FaSearch className="text-lg" />
                  Search
                </button>
              </div>

              {/* Action Buttons Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Buy Button */}
                <button
                  type="button"
                  onClick={() => goToResults("FOR_SALE", "/buy")}
                  className="flex items-center justify-center gap-3 bg-blue-100 text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-200 transition-all duration-300 hover:scale-105 active:scale-95"
                >
                  <FaShoppingCart className="text-lg" />
                  Buy
                </button>

                {/* Rent Button */}
                <button
                  type="button"
                  onClick={() => goToResults("FOR_RENT", "/rent")}
                  className="flex items-center justify-center gap-3 bg-green-100 text-green-600 px-6 py-3 rounded-lg font-semibold hover:bg-green-200 transition-all duration-300 hover:scale-105 active:scale-95"
                >
                  <FaKey className="text-lg" />
                  Rent
                </button>

                {/* List Property Button */}
                <button
                  type="button"
                  onClick={() => navigate("/sell")}
                  className="flex items-center justify-center gap-3 bg-purple-100 text-purple-600 px-6 py-3 rounded-lg font-semibold hover:bg-purple-200 transition-all duration-300 hover:scale-105 active:scale-95"
                >
                  <FaPlus className="text-lg" />
                  List Property
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Property Action Cards Section */}
      <div className="bg-gray-50 py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Buy Property Card */}
            <button
              type="button"
              onClick={() => goToResults("FOR_SALE", "/buy")}
              className="text-left bg-gradient-to-br from-blue-50 to-blue-100 p-8 rounded-2xl text-center hover:shadow-xl transition-all duration-300 hover:-translate-y-2"
            >
              <div className="w-20 h-20 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-6 hover:scale-110 transition-transform duration-300">
                <FaShoppingCart className="text-white text-2xl" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Buy Property</h3>
              <p className="text-gray-600 leading-relaxed text-lg">
                Browse every property for sale with photos, price, map and full
                details
              </p>
            </button>

            {/* Rent Property Card */}
            <button
              type="button"
              onClick={() => goToResults("FOR_RENT", "/rent")}
              className="text-left bg-gradient-to-br from-green-50 to-green-100 p-8 rounded-2xl text-center hover:shadow-xl transition-all duration-300 hover:-translate-y-2"
            >
              <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 hover:scale-110 transition-transform duration-300">
                <FaKey className="text-white text-2xl" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Rent Property</h3>
              <p className="text-gray-600 leading-relaxed text-lg">
                See what is available to rent, with monthly prices and full
                details
              </p>
            </button>

            {/* List Property Card */}
            <button
              type="button"
              onClick={() => navigate("/sell")}
              className="text-left bg-gradient-to-br from-purple-50 to-purple-100 p-8 rounded-2xl text-center hover:shadow-xl transition-all duration-300 hover:-translate-y-2"
            >
              <div className="w-20 h-20 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-6 hover:scale-110 transition-transform duration-300">
                <FaPlus className="text-white text-2xl" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">List Property</h3>
              <p className="text-gray-600 leading-relaxed text-lg">
                Sell or rent it out in four short steps; the listing appears on
                the site straight away
              </p>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Landing;
