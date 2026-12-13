import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const MotionLink = motion.create(Link);

const LiNavbar = ({ item, href, ...props }) => {
  const isInternal = typeof href === "string" && href.startsWith("/");
  const Component = isInternal ? MotionLink : motion.a;

  return (
    <motion.li
      variants={{
        hidden: { y: -20, opacity: 0 },
        visible: { y: 0, opacity: 1 },
      }}
      whileHover={{
        scale: 1.1,
        color: "#4f46e5",
        transition: { type: "spring", stiffness: 300 },
      }}
    >
      <Component
        className="relative text-gray-700 font-inter font-medium text-base leading-6 tracking-normal hover:text-indigo-600 transition-colors"
        {...(isInternal ? { to: href } : { href })}
        whileHover="hover"
        {...props}
      >
        {item}
        <motion.div
          className="absolute bottom-0 left-0 h-0.5 bg-indigo-600"
          initial={{ width: 0 }}
          variants={{
            hover: { width: "100%" },
          }}
          transition={{ duration: 0.3 }}
        />
      </Component>
    </motion.li>
  );
};

export default LiNavbar;
