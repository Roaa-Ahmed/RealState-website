import React from "react";
import Map from "./Map";
import { FaMapMarkerAlt } from "react-icons/fa";

const PropertyMap = ({ property }) => {
  const lat = Number(property?.coordinates?.lat);
  const lng = Number(property?.coordinates?.lng);
  const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);

  return (
    <div className="py-8 sm:py-10">
      <div className="mb-6">
        <h2 className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-2 relative inline-block">
          Property Location
        </h2>

        <div className="flex items-center gap-3 mt-2 mb-6">
          <FaMapMarkerAlt className="text-[#4B5563] flex-shrink-0 w-5 h-5" />
          <p className="font-normal text-base sm:text-lg text-[#4B5563] leading-normal">
            {property?.address}
          </p>
        </div>
      </div>

      {hasCoords ? (
        <Map
          lat={lat}
          lng={lng}
          label={property?.title}
          address={property?.address}
        />
      ) : (
        <p className="text-[#4B5563]">This listing has no map location yet.</p>
      )}
    </div>
  );
};

export default PropertyMap;
