import React, { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import { getCities, getCityCenter, getPropertyTypes } from "@/features/browser/api/localApi";
import { formatPrice, formatRent } from "@/lib/format";
import useListings from "@/features/listings/store";

const TYPE_LABELS = {
  APARTMENT: "Apartment",
  DUPLEX: "Duplex",
  STUDIO: "Studio",
  TOWNHOUSE: "Townhouse",
  VILLA: "Villa",
};

const AMENITY_OPTIONS = [
  { value: "security", label: "Security" },
  { value: "parking", label: "Parking" },
  { value: "balcony", label: "Balcony" },
  { value: "elevator", label: "Elevator" },
  { value: "pool", label: "Pool" },
  { value: "garden", label: "Garden" },
  { value: "gym", label: "Gym" },
  { value: "ac", label: "Air conditioning" },
  { value: "storage", label: "Storage" },
];

const STEPS = ["Purpose", "Details", "Price and photo", "Contact"];

const typeLabel = (type) =>
  TYPE_LABELS[type] ||
  String(type || "")
    .toLowerCase()
    .replace(/(^|\s)\w/g, (match) => match.toUpperCase());

// Shrink a chosen photo so it fits in browser storage.
const readPhoto = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("That photo could not be read."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("That photo could not be read."));
      image.onload = () => {
        const maxWidth = 1000;
        const scale = Math.min(1, maxWidth / image.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        const context = canvas.getContext("2d");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

const Label = ({ children, hint }) => (
  <span className="block mb-1">
    <span className="text-sm font-medium text-[#111827]">{children}</span>
    {hint ? <span className="block text-xs text-[#6B7280]">{hint}</span> : null}
  </span>
);

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-[#111827] outline-none focus:border-indigo-500";

const SellPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const addListing = useListings((state) => state.add);
  const fileInput = useRef(null);

  const cities = useMemo(() => getCities(), []);
  const types = useMemo(() => {
    const list = getPropertyTypes();
    return list.length ? list : Object.keys(TYPE_LABELS);
  }, []);

  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [photoBusy, setPhotoBusy] = useState(false);
  const [form, setForm] = useState({
    status: "FOR_SALE",
    type: types[0] || "APARTMENT",
    city: cities[0] || "",
    address: "",
    bedrooms: "",
    bathrooms: "",
    area_sqm: "",
    amenities: [],
    price: "",
    description: "",
    image: "",
    ownerName: "",
    ownerPhone: "",
    ownerEmail: "",
  });

  const update = (patch) => setForm((current) => ({ ...current, ...patch }));

  const toggleAmenity = (value) => {
    setForm((current) => {
      const has = current.amenities.includes(value);
      return {
        ...current,
        amenities: has
          ? current.amenities.filter((item) => item !== value)
          : [...current.amenities, value],
      };
    });
  };

  const validateStep = () => {
    if (step === 0) {
      if (!form.city) return "Please choose the city the property is in.";
      if (!form.type) return "Please choose the property type.";
      return "";
    }

    if (step === 1) {
      if (!form.address.trim()) return "Please write the street or area.";
      if (!form.area_sqm || Number(form.area_sqm) <= 0)
        return "Please enter the area in square metres.";
      if (form.bedrooms === "" || Number(form.bedrooms) < 0)
        return "Please enter the number of bedrooms (0 is fine for a studio).";
      if (form.bathrooms === "" || Number(form.bathrooms) < 0)
        return "Please enter the number of bathrooms.";
      return "";
    }

    if (step === 2) {
      if (!form.price || Number(form.price) <= 0)
        return "Please enter the price in EGP.";
      return "";
    }

    if (!form.ownerName.trim()) return "Please add your name.";
    if (!form.ownerPhone.trim()) return "Please add a phone number.";
    if (form.ownerEmail.trim() && !form.ownerEmail.includes("@"))
      return "Please check the email address.";
    return "";
  };

  const goNext = () => {
    const problem = validateStep();
    setError(problem);
    if (!problem) setStep((current) => Math.min(current + 1, STEPS.length - 1));
  };

  const goBack = () => {
    setError("");
    setStep((current) => Math.max(current - 1, 0));
  };

  const handlePhoto = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }

    setPhotoBusy(true);
    setError("");
    try {
      update({ image: await readPhoto(file) });
    } catch (problem) {
      setError(problem.message);
    } finally {
      setPhotoBusy(false);
    }
  };

  const submit = (event) => {
    event.preventDefault();
    const problem = validateStep();
    setError(problem);
    if (problem) return;

    const isRent = form.status === "FOR_RENT";
    const listing = {
      id: `user-${Date.now()}`,
      title: `${typeLabel(form.type)} for ${isRent ? "rent" : "sale"} in ${form.city}`,
      type: form.type,
      status: form.status,
      price: Number(form.price),
      currency: "EGP",
      address: form.address.trim(),
      city: form.city,
      country: "EG",
      area_sqm: Number(form.area_sqm),
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      amenities: form.amenities,
      images: form.image ? [form.image] : ["/Background1.png"],
      coordinates: getCityCenter(form.city),
      listed_at: new Date().toISOString().slice(0, 10),
      agent_id: null,
      description: form.description.trim(),
      badge: "new",
      owner: {
        name: form.ownerName.trim(),
        phone: form.ownerPhone.trim(),
        email: form.ownerEmail.trim(),
      },
    };

    addListing(listing);
    // The listing lists are cached for five minutes; refresh them so the new
    // property shows up straight away.
    queryClient.invalidateQueries();

    navigate(`/product-details/${listing.id}`);
  };

  const pricePreview = form.price
    ? form.status === "FOR_RENT"
      ? formatRent(Number(form.price), "EGP")
      : formatPrice(Number(form.price), "EGP")
    : "Not set yet";

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 sm:py-14">
      <h1 className="text-2xl sm:text-3xl font-semibold text-[#111827]">
        List your property
      </h1>
      <p className="text-[#4B5563] mt-2">
        Four short steps. Your listing is added to the site as soon as you
        publish it.
      </p>

      {/* Steps */}
      <ol className="flex flex-wrap gap-2 mt-6 mb-8">
        {STEPS.map((label, index) => (
          <li
            key={label}
            className={`text-xs sm:text-sm rounded-full px-3 py-1 border ${
              index === step
                ? "bg-indigo-600 text-white border-indigo-600"
                : index < step
                  ? "bg-indigo-50 text-indigo-700 border-indigo-100"
                  : "bg-white text-[#6B7280] border-gray-200"
            }`}
          >
            {index + 1}. {label}
          </li>
        ))}
      </ol>

      <form
        onSubmit={submit}
        className="bg-white rounded-2xl border border-[#6B728033] shadow-sm p-5 sm:p-7"
      >
        {step === 0 && (
          <div className="space-y-5">
            <div>
              <Label>Are you selling or renting it out?</Label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: "FOR_SALE", label: "Sell" },
                  { value: "FOR_RENT", label: "Rent" },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => update({ status: option.value })}
                    className={`rounded-lg border px-4 py-3 font-medium transition-colors ${
                      form.status === option.value
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                        : "border-gray-200 text-[#4B5563] hover:border-indigo-200"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="block">
              <Label>Property type</Label>
              <select
                className={inputClass}
                value={form.type}
                onChange={(event) => update({ type: event.target.value })}
              >
                {types.map((type) => (
                  <option key={type} value={type}>
                    {typeLabel(type)}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <Label>City</Label>
              <select
                className={inputClass}
                value={form.city}
                onChange={(event) => update({ city: event.target.value })}
              >
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <label className="block">
              <Label hint="Street, building or neighbourhood">Address</Label>
              <input
                className={inputClass}
                value={form.address}
                onChange={(event) => update({ address: event.target.value })}
                placeholder="12 El Nasr St, Nasr City"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="block">
                <Label>Area (m²)</Label>
                <input
                  className={inputClass}
                  type="number"
                  min="1"
                  value={form.area_sqm}
                  onChange={(event) => update({ area_sqm: event.target.value })}
                  placeholder="120"
                />
              </label>
              <label className="block">
                <Label>Bedrooms</Label>
                <input
                  className={inputClass}
                  type="number"
                  min="0"
                  value={form.bedrooms}
                  onChange={(event) => update({ bedrooms: event.target.value })}
                  placeholder="3"
                />
              </label>
              <label className="block">
                <Label>Bathrooms</Label>
                <input
                  className={inputClass}
                  type="number"
                  min="0"
                  value={form.bathrooms}
                  onChange={(event) => update({ bathrooms: event.target.value })}
                  placeholder="2"
                />
              </label>
            </div>

            <div>
              <Label hint="Optional - pick the ones that apply">
                Amenities
              </Label>
              <div className="flex flex-wrap gap-2">
                {AMENITY_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => toggleAmenity(option.value)}
                    className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                      form.amenities.includes(option.value)
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                        : "border-gray-200 text-[#4B5563] hover:border-indigo-200"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <label className="block">
              <Label
                hint={
                  form.status === "FOR_RENT"
                    ? "Monthly rent in Egyptian pounds"
                    : "Asking price in Egyptian pounds"
                }
              >
                {form.status === "FOR_RENT" ? "Rent per month" : "Price"}
              </Label>
              <input
                className={inputClass}
                type="number"
                min="1"
                value={form.price}
                onChange={(event) => update({ price: event.target.value })}
                placeholder="2500000"
              />
              <span className="block text-sm text-indigo-700 mt-2">
                {pricePreview}
              </span>
            </label>

            <label className="block">
              <Label hint="Optional">Description</Label>
              <textarea
                className={`${inputClass} min-h-28`}
                value={form.description}
                onChange={(event) => update({ description: event.target.value })}
                placeholder="Tell buyers what makes this place worth a visit."
              />
            </label>

            <div>
              <Label hint="Optional - one photo, shown first on the listing">
                Photo
              </Label>
              <div className="flex items-center gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-[#4B5563] hover:border-indigo-200"
                >
                  {photoBusy ? "Reading photo..." : "Choose a photo"}
                </button>
                {form.image && (
                  <>
                    <img
                      src={form.image}
                      alt="Your listing"
                      className="h-16 w-24 rounded-lg object-cover border border-gray-200"
                    />
                    <button
                      type="button"
                      onClick={() => update({ image: "" })}
                      className="text-sm text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </>
                )}
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhoto}
                />
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <Label>Your name</Label>
                <input
                  className={inputClass}
                  value={form.ownerName}
                  onChange={(event) => update({ ownerName: event.target.value })}
                  placeholder="Full name"
                />
              </label>
              <label className="block">
                <Label>Phone number</Label>
                <input
                  className={inputClass}
                  value={form.ownerPhone}
                  onChange={(event) =>
                    update({ ownerPhone: event.target.value })
                  }
                  placeholder="+20 1xx xxx xxxx"
                />
              </label>
            </div>

            <label className="block">
              <Label hint="Optional">Email</Label>
              <input
                className={inputClass}
                value={form.ownerEmail}
                onChange={(event) => update({ ownerEmail: event.target.value })}
                placeholder="you@example.com"
              />
            </label>

            <div className="rounded-xl bg-gray-50 border border-gray-200 p-4 text-sm text-[#4B5563]">
              <p className="font-medium text-[#111827] mb-2">Summary</p>
              <p>
                {typeLabel(form.type)} in {form.city} ·{" "}
                {form.status === "FOR_RENT" ? "for rent" : "for sale"}
              </p>
              <p>
                {form.area_sqm || "?"} m² · {form.bedrooms || 0} bedrooms ·{" "}
                {form.bathrooms || 0} bathrooms
              </p>
              <p className="mt-1 font-medium text-indigo-700">{pricePreview}</p>
            </div>
          </div>
        )}

        {error && (
          <p role="alert" className="mt-5 text-sm text-red-600">
            {error}
          </p>
        )}

        <div className="flex items-center justify-between gap-3 mt-7">
          <button
            type="button"
            onClick={goBack}
            disabled={step === 0}
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-[#4B5563] disabled:opacity-40"
          >
            Back
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={goNext}
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Continue
            </button>
          ) : (
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Publish listing
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default SellPage;
