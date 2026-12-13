import RoomInfo from "./RoomInfo";
import { formatDate, formatPrice, formatRent } from "@/lib/format";

const AMENITY_LABELS = {
  ac: "Air conditioning",
  balcony: "Balcony",
  elevator: "Elevator",
  garden: "Garden",
  gym: "Gym",
  parking: "Parking",
  pool: "Pool",
  security: "Security",
  storage: "Storage",
};

const labelFor = (amenity) =>
  AMENITY_LABELS[String(amenity).toLowerCase()] ??
  String(amenity).replace(/-/g, " ");

const PropertyInfo = ({ property, agent }) => {
  const isRent = property.status === "FOR_RENT";
  const price = isRent
    ? formatRent(property.price, property.currency)
    : formatPrice(property.price, property.currency);
  const amenities = Array.isArray(property.amenities) ? property.amenities : [];

  return (
    <div className="bg-white w-full md:w-[650px] rounded-[20px] border border-[#6B728033] p-4 sm:p-6 shadow-sm">
      {/* Price & status */}
      <div className="flex flex-row items-center justify-between gap-2 mb-6">
        <h1 className="font-poppins text-[#111827] font-semibold text-2xl sm:text-4xl leading-normal">
          {price}
        </h1>
        <span className="text-[#6B7280] text-sm sm:text-base font-medium bg-gray-100 px-3 py-1 rounded-full whitespace-nowrap">
          {isRent ? "For Rent" : "For Sale"}
        </span>
      </div>

      {/* Title */}
      <div className="mb-4">
        <h2 className="font-medium text-xl sm:text-2xl text-gray-900 leading-normal">
          {property.title}
        </h2>
        <p className="text-sm text-gray-500 capitalize mt-1">
          {String(property.type).toLowerCase()} · listed {formatDate(property.listed_at)}
        </p>
      </div>

      {/* Address */}
      <div className="flex items-center gap-3 mb-6">
        <svg
          width="18"
          height="22"
          viewBox="0 0 21 25"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="flex-shrink-0"
        >
          <path
            d="M11.7961 24.375C14.6016 21.2402 21 13.6426 21 9.375C21 4.19922 16.2969 0 10.5 0C4.70312 0 0 4.19922 0 9.375C0 13.6426 6.39844 21.2402 9.20391 24.375C9.87656 25.1221 11.1234 25.1221 11.7961 24.375ZM10.5 6.25C11.4283 6.25 12.3185 6.57924 12.9749 7.16529C13.6313 7.75134 14 8.5462 14 9.375C14 10.2038 13.6313 10.9987 12.9749 11.5847C12.3185 12.1708 11.4283 12.5 10.5 12.5C9.57174 12.5 8.6815 12.1708 8.02513 11.5847C7.36875 10.9987 7 10.2038 7 9.375C7 8.5462 7.36875 7.75134 8.02513 7.16529C8.6815 6.57924 9.57174 6.25 10.5 6.25Z"
            fill="#4B5563"
          />
        </svg>
        <p className="font-normal text-base sm:text-lg text-[#4B5563] leading-normal">
          {property.address}
        </p>
      </div>

      {/* Rooms */}
      <RoomInfo
        bedrooms={property.bedrooms}
        bathrooms={property.bathrooms}
        areaSqm={property.area_sqm}
      />

      {/* Description */}
      {property.description && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
          <p className="text-[#4B5563] leading-relaxed">{property.description}</p>
        </div>
      )}

      {/* Amenities */}
      {amenities.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Amenities</h3>
          <ul className="flex flex-wrap gap-2">
            {amenities.map((amenity) => (
              <li
                key={amenity}
                className="capitalize text-sm text-[#4B5563] bg-gray-100 rounded-full px-3 py-1"
              >
                {labelFor(amenity)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Agent, or the owner when the listing was added through the site */}
      {(agent || property.owner) && (
        <div className="mt-6 border-t border-gray-100 pt-5">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {agent ? "Listed by" : "Listed by the owner"}
          </h3>
          <p className="text-[#111827] font-medium">
            {(agent || property.owner).name}
          </p>
          <p className="text-sm text-[#4B5563]">
            {(agent || property.owner).phone ? (
              <a
                className="hover:text-indigo-600"
                href={`tel:${(agent || property.owner).phone}`}
              >
                {(agent || property.owner).phone}
              </a>
            ) : null}
            {(agent || property.owner).phone && (agent || property.owner).email
              ? " · "
              : null}
            {(agent || property.owner).email ? (
              <a
                className="hover:text-indigo-600"
                href={`mailto:${(agent || property.owner).email}`}
              >
                {(agent || property.owner).email}
              </a>
            ) : null}
          </p>
        </div>
      )}
    </div>
  );
};

export default PropertyInfo;
