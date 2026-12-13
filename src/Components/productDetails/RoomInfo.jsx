import { FaBath, FaBed, FaExpand } from "react-icons/fa";
import { formatArea } from "@/lib/format";

const RoomInfo = ({ bedrooms = 0, bathrooms = 0, areaSqm = 0 }) => {
  return (
    <div className="flex items-center gap-4 text-gray-600 mb-4 flex-wrap">
      <div className="flex items-center gap-1">
        <FaBed className="text-sm" />
        <span className="text-sm">
          {bedrooms} {Number(bedrooms) === 1 ? "Bed" : "Beds"}
        </span>
      </div>
      <span className="text-gray-300">•</span>
      <div className="flex items-center gap-1">
        <FaBath className="text-sm" />
        <span className="text-sm">
          {bathrooms} {Number(bathrooms) === 1 ? "Bath" : "Baths"}
        </span>
      </div>
      <span className="text-gray-300">•</span>
      <div className="flex items-center gap-1">
        <FaExpand className="text-sm" />
        <span className="text-sm">{formatArea(areaSqm)}</span>
      </div>
    </div>
  );
};

export default RoomInfo;
