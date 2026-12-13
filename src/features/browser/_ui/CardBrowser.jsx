import React, { useMemo } from "react";

//  LOCAL COMPONENTS
import { ButtonLocal } from "@/Components";
import { IconLabel, DetailsRooms } from "@/features/browser";
import { cardVariants } from "../../../animations/BrowserAnimation";
import useFavorites from "@/features/favorites/store";
import { formatPrice, formatRent } from "@/lib/format";

//EXTERNAL COMPONENTS
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

// EXTERNAL Icons
import { MdLocationOn } from "react-icons/md";
import { Heart } from "lucide-react";

// EXTERNAL HOOKS
import { useSnackbar } from "notistack";

const CardBrowser = React.memo(({ view, data, i }) => {
  const { enqueueSnackbar } = useSnackbar();
  const isFavorite = useFavorites((s) => s.ids.includes(String(data.id)));
  const toggleFavorite = useFavorites((s) => s.toggle);

  const handleFavorite = (event) => {
    event.preventDefault();
    event.stopPropagation();
    const saved = toggleFavorite(data.id);
    enqueueSnackbar(
      saved ? `${data.title} added to favorites` : `${data.title} removed from favorites`,
      { variant: saved ? "success" : "info" }
    );
  };

  const badgeStyle = useMemo(() => {
    const badge = String(data.badge ?? "").toLowerCase();
    if (badge === "new") return "bg-[#EF4444]";
    if (badge === "premium" || badge === "primum") return "bg-[#D4AF37]";
    if (badge === "featured") return "bg-[#4F46E5]";
    return "bg-primary";
  }, [data.badge]);

  const isRent = data.status === "FOR_RENT";
  const price = isRent
    ? formatRent(data.price, data.currency)
    : formatPrice(data.price, data.currency);

  return (
    <motion.div
      variants={cardVariants(i)}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      layout="position"
      className={`max-w-2xl bg-white border border-[#E5E7EB] rounded-xl overflow-hidden shadow-sm ${
        !view && "md:w-2xl"
      }`}
    >
      {/* IMAGE CONTAINER */}
      <div className="relative rounded-t-xl">
        {/* BADGE & HEART ICON */}
        <div className="absolute top-3 left-3 right-3 z-10 flex justify-between items-center flex-wrap">
          {data.badge ? (
            <span
              className={`block px-3 py-1 text-white text-sm font-medium leading-5 capitalize ${badgeStyle} rounded-4xl`}
            >
              {data.badge}
            </span>
          ) : (
            <span />
          )}
          <button
            type="button"
            aria-label={
              isFavorite
                ? `Remove ${data.title} from favorites`
                : `Save ${data.title} to favorites`
            }
            aria-pressed={isFavorite}
            className={`flex items-center justify-center w-8 h-8 rounded-full bg-white shadow-sm cursor-pointer transition-colors ${
              isFavorite ? "text-red-500" : "text-[#9CA3AF] hover:text-red-500"
            }`}
            onClick={handleFavorite}
          >
            <Heart
              className="h-4 w-4 text-inherit"
              fill={isFavorite ? "currentColor" : "none"}
            />
          </button>
        </div>

        {/* IMAGE */}
        <Link to={`/product-details/${data.id}`} className="block">
          <img
            src={data.images?.[0] || "/Background1.png"}
            alt={data.title}
            className="w-full h-64 object-cover rounded-t-xl rounded-b-none"
            width="500"
            height="333"
            loading="lazy"
          />
        </Link>
      </div>

      {/* DETAILS CONTAINER */}
      <div className="p-3 sm:p-6 text-black capitalize">
        <div className="flex justify-between items-center flex-wrap gap-2">
          <span className="block text-[#111827] text-xl font-bold leading-7">
            {price}
          </span>
          <span className="text-[#6B7280] text-sm font-normal leading-5">
            {isRent ? "for rent" : "for sale"}
          </span>
        </div>

        {/* HEADING */}
        <h3 className="text-[#111827] text-base leading-6 font-medium mt-3 mb-2">
          <Link
            to={`/product-details/${data.id}`}
            className="hover:text-indigo-600 transition-colors"
          >
            {data.title}
          </Link>
        </h3>

        {/* LOCATION */}
        <IconLabel
          label={data.address}
          icon={MdLocationOn}
          variantDiv="mb-3 gap-2"
          variant="!text-lg -ms-1 !me-0"
        />

        {/* BED & BATH & SIZE */}
        <DetailsRooms
          bedrooms={data.bedrooms}
          bathrooms={data.bathrooms}
          areaSqm={data.area_sqm}
        />

        <ButtonLocal
          as={Link}
          to={`/product-details/${data.id}`}
          variant="w-full block purple-interactive mt-3"
        >
          view details
        </ButtonLocal>
      </div>
    </motion.div>
  );
});

export default CardBrowser;
