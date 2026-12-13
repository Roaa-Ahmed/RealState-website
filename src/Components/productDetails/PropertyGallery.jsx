import { lazy, Suspense, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Box, Loader2 } from "lucide-react";
import { tourSetFor } from "@/features/tour/tourSets";

/* The 3D walkthrough is its own chunk: it pulls in three.js, so it is only
   fetched when a listing that has one is opened. */
const ApartmentTour = lazy(() => import("@/features/tour/ApartmentTour"));

const FALLBACK_IMAGE = "/Background1.png";

const TourFallback = () => (
  <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#eef0f7]">
    <Loader2 className="h-8 w-8 animate-spin text-[#4F46E5]" />
    <p className="text-[13px] font-medium text-slate-600">Loading 3D walkthrough</p>
  </div>
);

const PropertyGallery = ({ property }) => {
  const allImages = Array.isArray(property?.images) ? property.images : [];
  // db.json mixes each listing's own photo with random picsum placeholders;
  // show the listing's real photos and fall back to everything only if none.
  const ownImages = allImages.filter((src) => !String(src).includes("picsum.photos"));
  const images = ownImages.length ? ownImages : allImages.length ? allImages : [FALLBACK_IMAGE];

  // Every listing opens on its 360° tour. The set is typed to the property:
  // a villa gets a house with a garden and a pool, a duplex an upper floor, a
  // studio a single open space. The set is chosen from the listing id, so it
  // never changes between reloads.
  const tourRooms = tourSetFor(property?.id, property?.type);

  const [active, setActive] = useState(0);
  const [showTour, setShowTour] = useState(true);

  useEffect(() => {
    setActive(0);
    setShowTour(true);
  }, [property?.id]);

  const mainImage = images[active] ?? images[0];
  const sideImages = images.filter((_, index) => index !== active).slice(0, 2);

  return (
    <div className="max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="pb-10 max-w-7xl mx-auto px-0 sm:px-6 lg:px-8"
      >
        <div className="w-full flex flex-col md:flex-row gap-4 mb-6">
          {/* Main slot: the 3D walkthrough, or the photo picked below */}
          <div className="w-full md:flex-1 relative h-[300px] sm:h-[400px] md:h-[500px] rounded-2xl overflow-hidden bg-gray-100">
            {showTour ? (
              <Suspense fallback={<TourFallback />}>
                <ApartmentTour
                  key={property?.id}
                  fallbackPhoto={mainImage}
                  listingTitle={property?.title}
                  rooms={tourRooms}
                  onShowPhotos={() => setShowTour(false)}
                />
              </Suspense>
            ) : (
              <>
                <img
                  src={mainImage}
                  alt={property?.title ? `${property.title} — main photo` : "Property photo"}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setShowTour(true)}
                    className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-sm transition hover:bg-black/75"
                  >
                    <Box className="h-3.5 w-3.5" />
                  360° tour
                </button>
              </>
            )}
          </div>

          {/* Side images */}
          {sideImages.length > 0 && (
            <div className="hidden md:flex md:w-1/5 flex-col gap-4">
              {sideImages.map((src) => (
                <div
                  key={src}
                  className="relative h-[240px] rounded-xl overflow-hidden bg-gray-100"
                >
                  <img
                    src={src}
                    alt={property?.title ? `${property.title} — photo` : "Property photo"}
                    className="object-cover h-full w-full"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="mb-4 text-[11.5px] leading-snug text-gray-500">
          The 360° tour is a sample of rooms from real photographs, not this
          listing&apos;s own floor plan. The photos below are this property.
        </p>

        {/* Thumbnails */}
        <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory sm:grid sm:overflow-visible sm:grid-cols-3 md:grid-cols-5 sm:gap-4 py-4 border-t-2 border-b-2 border-gray-100 mt-6 mb-2">
          {images.map((src, i) => {
            const selected = !showTour && i === active;
            return (
              <button
                type="button"
                key={`${src}-${i}`}
                onClick={() => {
                  setActive(i);
                  setShowTour(false);
                }}
                aria-label={`Show photo ${i + 1}`}
                aria-pressed={selected}
                className={`relative flex-none w-[160px] h-[140px] sm:w-full rounded-xl overflow-hidden shadow-md snap-center cursor-pointer transition-all ${
                  selected
                    ? "ring-2 ring-[#4F46E5] ring-offset-2"
                    : "opacity-90 hover:opacity-100"
                }`}
              >
                <img
                  src={src}
                  alt={property?.title ? `${property.title} — thumbnail ${i + 1}` : "Property photo"}
                  className="object-cover h-full w-full transition-transform duration-500 hover:scale-105"
                />
              </button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};

export default PropertyGallery;
