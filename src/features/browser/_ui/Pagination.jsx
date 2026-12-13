import React from "react";

// LOCAL COMPONENTS
import {Section} from "@/Components";
import { layoutVariants } from "../../../animations/BrowserAnimation";

//  EXTARNAL COMPONENTS
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import { motion } from "framer-motion";
import useIsSmallScreen from "@/hooks/useIsSmallScreen ";

const PaginationSection = ({ count, onChange, page }) => {
    const isSmallScreen = useIsSmallScreen();

  return (
    <Section variant="!border-b-0 ">
      <motion.div variants={layoutVariants} initial="hidden" whileInView="show">
        <Stack spacing={2}>
          <Pagination
            page={page}
            count={count}
            siblingCount={1}
            boundaryCount={1}
            onChange={(_, p) => onChange(p)}
            variant="outlined"
            shape="rounded"
            size={isSmallScreen ? "medium" : "large"}
            sx={{
              "& ul": { justifyContent: "center", gap: "4px 2px" },
              "& .MuiPaginationItem-root": {
                borderColor: "#D1D5DB",
                borderRadius: "8px",
                color: "#374151",
              },
              "& .MuiPaginationItem-page.Mui-selected:hover, & .MuiPaginationItem-page.Mui-selected":
                {
                  background: "#6155F5",
                  color: "white",
                },
            }}
          />
        </Stack>
      </motion.div>
    </Section>
  );
};

export default PaginationSection;
