import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import PropertyGallery from "../Components/productDetails/PropertyGallery";
import PropertyInfo from "../Components/productDetails/PropertyInfo";
import PropertyBookingForm from "../Components/productDetails/PropertyBookingForm";
import PropertyMap from "../Components/productDetails/PropertyMap";
import Booking from "../Components/Booking";
import { LoadingSection, ErrorSection } from "@/features/browser";
import usePropertyQuery, { useAgentQuery } from "@/features/browser/hooks/useProperty";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: property, isLoading, isError, error, refetch } = usePropertyQuery(id);
  const { data: agent } = useAgentQuery(property?.agent_id);

  // Old links pointed at /product-details with no id.
  useEffect(() => {
    if (!id) navigate("/buy", { replace: true });
  }, [id, navigate]);

  if (isLoading) {
    return <LoadingSection isAllPage variant="!min-h-[70vh]" />;
  }

  if (isError || !property) {
    return (
      <ErrorSection
        error={error || { message: "This property could not be found." }}
        refetch={refetch}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <PropertyGallery property={property} />

      <div className="flex items-start flex-wrap gap-4">
        <PropertyInfo property={property} agent={agent} />
        <PropertyBookingForm property={property} agent={agent} />
      </div>

      <PropertyMap property={property} />

      <div id="book-visit" className="scroll-mt-24">
        <Booking property={property} embedded />
      </div>
    </div>
  );
};

export default ProductDetails;
