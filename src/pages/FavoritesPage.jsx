import React, { useMemo } from "react";
import { Link } from "react-router-dom";

import { Section, Heading, ButtonLocal } from "@/Components";
import { CardBrowser } from "@/features/browser";
import { getPropertiesByIds } from "@/features/browser/api/localApi";
import useFavorites from "@/features/favorites/store";

const FavoritesPage = () => {
  const ids = useFavorites((s) => s.ids);
  const items = useMemo(() => getPropertiesByIds(ids), [ids]);

  return (
    <Section variant="!border-b-0 min-h-[60vh]">
      <Heading
        label="Your saved properties"
        text={
          items.length
            ? `${items.length} ${items.length === 1 ? "property" : "properties"} saved`
            : "Tap the heart on any listing to keep it here"
        }
      />

      {items.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-4 text-center">
          <p className="text-[#4B5563]">
            You haven&apos;t saved any properties yet.
          </p>
          <ButtonLocal
            as={Link}
            to="/buy"
            variant="purple-interactive !px-6 !py-3 !text-base"
          >
            browse properties
          </ButtonLocal>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-6">
          {items.map((item, index) => (
            <CardBrowser key={item.id} view={true} data={item} i={index} />
          ))}
        </div>
      )}
    </Section>
  );
};

export default FavoritesPage;
