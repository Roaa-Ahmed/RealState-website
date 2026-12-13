import { useState } from "react";
import { CiHeart } from "react-icons/ci";
import { TbPhoneCall } from "react-icons/tb";
import { FaCalendarAlt } from "react-icons/fa";
import { motion } from "framer-motion";
import { useSnackbar } from "notistack";
import { ScrollInTo } from "@/Components";
import useFavorites from "@/features/favorites/store";

const PropertyBookingForm = ({ property, agent }) => {
  const { enqueueSnackbar } = useSnackbar();
  const isFavorite = useFavorites((s) => s.ids.includes(String(property.id)));
  const toggleFavorite = useFavorites((s) => s.toggle);
  const [showContact, setShowContact] = useState(false);

  const buttonVariants = {
    initial: { scale: 1 },
    hover: { scale: 1.02, transition: { duration: 0.2 } },
    tap: { scale: 0.98, transition: { duration: 0.1 } },
  };

  const handleFavorite = () => {
    const saved = toggleFavorite(property.id);
    enqueueSnackbar(
      saved
        ? `${property.title} added to your favorites`
        : `${property.title} removed from your favorites`,
      { variant: saved ? "success" : "info" }
    );
  };

  return (
    <motion.div
      className="w-full md:w-[530px] rounded-[20px] border border-[#6B728033] p-4 sm:p-6 shadow-sm bg-white"
      initial="hidden"
      animate="visible"
    >
      <div className="flex flex-col space-y-4 sm:space-y-6">
        <motion.button
          type="button"
          onClick={handleFavorite}
          aria-pressed={isFavorite}
          className={`flex gap-3 cursor-pointer items-center justify-center h-[54px] sm:h-[62px] px-4 sm:px-6 w-full rounded-lg border bg-white font-medium transition-colors ${
            isFavorite
              ? "border-red-200 text-red-600"
              : "border-gray-200 text-gray-800"
          }`}
          variants={buttonVariants}
          initial="initial"
          whileHover="hover"
          whileTap="tap"
        >
          <CiHeart className="w-[22px] h-[22px]" />
          <span>{isFavorite ? "Saved to Favorites" : "Save to Favorites"}</span>
        </motion.button>

        <motion.button
          type="button"
          onClick={() => setShowContact((open) => !open)}
          aria-expanded={showContact}
          className="flex gap-3 cursor-pointer items-center justify-center h-[54px] sm:h-[62px] px-4 sm:px-6 w-full rounded-lg border border-gray-200 bg-white text-gray-800 font-medium"
          variants={buttonVariants}
          initial="initial"
          whileHover="hover"
          whileTap="tap"
        >
          <TbPhoneCall className="w-[22px] h-[22px]" />
          <span>Contact Seller</span>
        </motion.button>

        {showContact && (
          <div className="rounded-lg bg-gray-50 border border-gray-200 p-4 text-sm text-[#4B5563]">
            {agent || property.owner ? (
              <>
                <p className="font-medium text-[#111827]">
                  {(agent || property.owner).name}
                </p>
                {(agent || property.owner).phone ? (
                  <p>
                    <a
                      className="hover:text-indigo-600"
                      href={`tel:${(agent || property.owner).phone}`}
                    >
                      {(agent || property.owner).phone}
                    </a>
                  </p>
                ) : null}
                {(agent || property.owner).email ? (
                  <p>
                    <a
                      className="hover:text-indigo-600"
                      href={`mailto:${(agent || property.owner).email}`}
                    >
                      {(agent || property.owner).email}
                    </a>
                  </p>
                ) : null}
              </>
            ) : (
              <p>No contact details were added to this listing.</p>
            )}
          </div>
        )}

        <motion.button
          type="button"
          onClick={() => ScrollInTo("book-visit")}
          className="flex gap-3 cursor-pointer items-center justify-center h-[54px] sm:h-[62px] px-4 sm:px-6 w-full rounded-lg bg-[#4F46E5] text-white font-medium shadow-md"
          variants={buttonVariants}
          initial="initial"
          whileHover="hover"
          whileTap="tap"
        >
          <FaCalendarAlt className="w-[20px] h-[20px]" />
          <span>Book a Visit</span>
        </motion.button>
      </div>
    </motion.div>
  );
};

export default PropertyBookingForm;
