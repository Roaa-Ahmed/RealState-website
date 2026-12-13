import React, { useMemo } from "react";
import { Link } from "react-router-dom";

import { getCityStats } from "@/features/browser/api/localApi";
import { formatPrice, formatRent } from "@/lib/format";

const Stat = ({ label, value }) => (
  <div className="text-center">
    <p className="text-lg font-semibold text-[#111827]">{value}</p>
    <p className="text-xs text-[#6B7280]">{label}</p>
  </div>
);

const RegionsPage = () => {
  const cities = useMemo(() => getCityStats(), []);
  const total = cities.reduce((sum, city) => sum + city.total, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 sm:py-14">
      <h1 className="text-2xl sm:text-3xl font-semibold text-[#111827]">
        Regions
      </h1>
      <p className="text-[#4B5563] mt-2">
        {total} properties across {cities.length}{" "}
        {cities.length === 1 ? "city" : "cities"}. Pick a city to see what is
        for sale or for rent there.
      </p>

      {cities.length === 0 ? (
        <p className="mt-8 text-[#4B5563]">
          There are no listings on the site yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {cities.map((city) => (
            <div
              key={city.city}
              className="bg-white rounded-2xl border border-[#6B728033] shadow-sm overflow-hidden flex flex-col"
            >
              <img
                src={city.image || "/Background1.png"}
                alt={city.city}
                className="h-40 w-full object-cover"
              />

              <div className="p-5 flex flex-col flex-1">
                <h2 className="text-xl font-semibold text-[#111827]">
                  {city.city}
                </h2>

                <div className="grid grid-cols-3 gap-2 mt-4">
                  <Stat label="listings" value={city.total} />
                  <Stat label="for sale" value={city.sale} />
                  <Stat label="for rent" value={city.rent} />
                </div>

                <div className="text-sm text-[#4B5563] mt-4 space-y-1">
                  {city.fromSale !== null && (
                    <p>Sale prices from {formatPrice(city.fromSale, "EGP")}</p>
                  )}
                  {city.fromRent !== null && (
                    <p>Rent from {formatRent(city.fromRent, "EGP")}</p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 mt-5 pt-1">
                  {city.sale > 0 && (
                    <Link
                      to={`/buy?city=${encodeURIComponent(city.city)}`}
                      className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                    >
                      Buy in {city.city}
                    </Link>
                  )}
                  {city.rent > 0 && (
                    <Link
                      to={`/rent?city=${encodeURIComponent(city.city)}`}
                      className="rounded-lg border border-indigo-200 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-50"
                    >
                      Rent in {city.city}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RegionsPage;
