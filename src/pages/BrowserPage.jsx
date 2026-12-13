import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

// LOCAL COMPONENTS
import { Section } from "@/Components";
import {
  ResultsBrowser,
  SearchBrowser,
  FilterBrowser,
  useProductsFilters,
} from "@/features/browser";
// import SignUpForm from "./SignupPage";

const BrowserPage = React.memo(({ mode }) => {
  const [view, setView] = useState(true);
  const setStatus = useProductsFilters((s) => s.setStatus);
  const setPage = useProductsFilters((s) => s.setPage);
  const setSearch = useProductsFilters((s) => s.setSearch);
  const [searchParams] = useSearchParams();

  useEffect(() => {
    // /buy?city=Cairo and /rent?city=Giza come from the Regions page and the
    // footer, so open the list already filtered.
    const city = searchParams.get("city");
    const type = searchParams.get("type");

    setStatus(mode);
    setSearch(city || type ? { city_like: city, type } : {});
    setPage(1);
  }, [mode, searchParams, setPage, setSearch, setStatus]);

  return (
    <>
      <Section variant="border-b-0 !p-0">
        <SearchBrowser modeNavigate={mode} />
        <FilterBrowser view={view} setView={setView} />
        <ResultsBrowser view={view} setView={setView} modeNavigate={mode} />
      </Section>
    </>
  );
});

export default BrowserPage;
