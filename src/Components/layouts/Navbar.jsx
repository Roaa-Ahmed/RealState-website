import React, { useState, useEffect } from "react";
//LOCAL  COMPONENTS
import LiNavbar from "../ui/LiNavbar";
import LiNavbarMobile from "../ui/LiNavbarMobile";
import useAuth from "@/features/auth/store/auth";
import useFavorites from "@/features/favorites/store";

// EXTERNAL COMPONENTS
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { useSnackbar } from "notistack";

// EXTERNAL ICONS
import { FaBuilding } from "react-icons/fa6";
import { FaRegHeart, FaTimes } from "react-icons/fa";
import { BsPerson } from "react-icons/bs";
import { HiMenuAlt3 } from "react-icons/hi";

const MotionLink = motion.create(Link);

const Navbar = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const favoritesCount = useFavorites((s) => s.ids.length);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  const handleLogout = () => {
    logout();
    enqueueSnackbar("You are logged out.", { variant: "info" });
    closeSidebar();
    navigate("/");
  };

  const firstName = user?.name ? String(user.name).split(" ")[0] : "";

  return (
    <>
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? "bg-white/95 backdrop-blur-md shadow-lg"
            : "bg-white shadow-sm"
        }`}
      >
        <div className="mx-auto max-w-screen-xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo with hover animation */}
            <motion.div
              className="flex md:items-center md:gap-12"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <MotionLink
                className="flex items-center gap-1"
                to="/"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <span className="sr-only">Home</span>
                <motion.div
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 5 }}
                >
                  <FaBuilding className="h-8 w-10 text-indigo-600" />
                </motion.div>
                <motion.h2
                  className="font-inter font-bold text-[calc(20px*var(--type-scale))] leading-[calc(28px*var(--type-scale))] tracking-normal"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                >
                  Hub Estate Real
                </motion.h2>
              </MotionLink>
            </motion.div>

            {/* Desktop Navigation with stagger animation */}
            <div className="hidden md:block">
              <nav aria-label="Global">
                <motion.ul
                  className="flex items-center gap-6 text-xl"
                  initial="hidden"
                  animate="visible"
                  variants={{
                    hidden: { opacity: 0 },
                    visible: {
                      opacity: 1,
                      transition: {
                        staggerChildren: 0.1,
                        delayChildren: 0.2,
                      },
                    },
                  }}
                >
                  <LiNavbar item="Buy" href="/buy" prefetch="intent" />
                  <LiNavbar item="Rent" href="/rent" prefetch="intent" />
                  <LiNavbar item="Sell" href="/sell" prefetch="intent" />
                  <LiNavbar item="Regions" href="/regions" prefetch="intent" />
                  <LiNavbar item="Assistant" href="/chatbot" prefetch="intent" />
                </motion.ul>
              </nav>
            </div>

            {/* Right Side Icons with animations */}
            <motion.div
              className="flex items-center gap-2 sm:gap-4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
            >
              {/* Favorites */}
              <MotionLink
                to="/favorites"
                aria-label={`Favorites${favoritesCount ? ` (${favoritesCount})` : ""}`}
                className="relative"
                whileHover={{ scale: 1.2, rotate: 5 }}
                whileTap={{ scale: 0.9 }}
              >
                <FaRegHeart className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700 hover:text-red-500 transition-colors" />
                {favoritesCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-[calc(10px*var(--type-scale))] leading-4 text-center font-semibold">
                    {favoritesCount}
                  </span>
                )}
              </MotionLink>

              {/* Profile */}
              {!user && (
                <MotionLink
                  to="/login"
                  aria-label="Log in"
                  whileHover={{ scale: 1.2, rotate: -5 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <BsPerson className="w-6 h-6 sm:w-7 sm:h-7 text-gray-700 hover:text-indigo-600 transition-colors" />
                </MotionLink>
              )}

              {/* Account / Login */}
              <div className="hidden sm:flex sm:gap-3 sm:items-center">
                {user ? (
                  <>
                    <span className="text-sm font-medium text-gray-700 whitespace-nowrap">
                      Hi, {firstName}
                    </span>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <MotionLink
                    className="relative overflow-hidden rounded-md bg-gradient-to-r from-indigo-600 to-purple-600 px-3 sm:px-5 py-2 sm:py-2.5 text-sm sm:text-base text-white shadow-lg font-inter font-normal leading-[100%] tracking-normal text-center"
                    to="/signup"
                    whileHover="hover"
                    whileTap={{ scale: 0.95 }}
                    initial={{ backgroundPosition: "0% 50%" }}
                    variants={{
                      hover: {
                        backgroundPosition: "100% 50%",
                        scale: 1.05,
                        boxShadow: "0 10px 25px rgba(79, 70, 229, 0.3)",
                      },
                    }}
                    transition={{ duration: 0.3 }}
                  >
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-purple-600 to-indigo-600 opacity-0"
                      variants={{
                        hover: { opacity: 1 },
                      }}
                      transition={{ duration: 0.3 }}
                    />
                    <span className="relative z-10">Login / Sign Up</span>
                  </MotionLink>
                )}
              </div>

              {/* Mobile Menu Button with rotation */}
              <motion.button
                onClick={toggleSidebar}
                aria-label="Open menu"
                className="md:hidden p-2 text-gray-700 hover:text-indigo-600 transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                animate={{ rotate: isSidebarOpen ? 180 : 0 }}
                transition={{ duration: 0.3 }}
              >
                <HiMenuAlt3 className="w-6 h-6" />
              </motion.button>
            </motion.div>
          </div>
        </div>
      </motion.header>

      {/* Mobile Sidebar with enhanced animations */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            className="fixed inset-0 z-50 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Animated Overlay */}
            <motion.div
              className="fixed inset-0  bg-opacity-50 backdrop-blur-sm"
              onClick={closeSidebar}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            {/* Sidebar with slide and scale animation */}
            <motion.div
              className="fixed top-0 right-0 h-full w-80 bg-white shadow-2xl"
              initial={{ x: "100%", scale: 0.95 }}
              animate={{ x: 0, scale: 1 }}
              exit={{ x: "100%", scale: 0.95 }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 30,
              }}
            >
              <div className="flex flex-col h-full">
                {/* Sidebar Header */}
                <motion.div
                  className="flex items-center justify-between p-4 border-b border-gray-200"
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <div className="flex items-center gap-2">
                    <motion.div
                      animate={{ rotate: [0, 360] }}
                      transition={{ duration: 1, delay: 0.3 }}
                    >
                      <FaBuilding className="h-6 w-6 text-indigo-600" />
                    </motion.div>
                    <h3 className="font-inter font-bold text-lg">
                      Hub Estate Real
                    </h3>
                  </div>
                  <motion.button
                    onClick={closeSidebar}
                    aria-label="Close menu"
                    className="p-2 text-gray-500 hover:text-gray-700 transition-colors rounded-full hover:bg-gray-100"
                    whileHover={{
                      scale: 1.1,
                      rotate: 90,
                      backgroundColor: "#fee2e2",
                      color: "#dc2626",
                    }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <FaTimes className="w-5 h-5" />
                  </motion.button>
                </motion.div>

                {/* Navigation Links with stagger */}
                <nav className="flex-1 p-4">
                  <motion.ul
                    className="space-y-4"
                    initial="hidden"
                    animate="visible"
                    variants={{
                      hidden: { opacity: 0 },
                      visible: {
                        opacity: 1,
                        transition: {
                          staggerChildren: 0.1,
                          delayChildren: 0.3,
                        },
                      },
                    }}
                  >
                    <LiNavbarMobile
                      item="buy"
                      href="/buy"
                      closeSidebar={closeSidebar}
                      prefetch="intent"
                    />
                    <LiNavbarMobile
                      item="rent"
                      href="/rent"
                      closeSidebar={closeSidebar}
                      prefetch="intent"
                    />
                    <LiNavbarMobile
                      item="sell"
                      href="/sell"
                      closeSidebar={closeSidebar}
                      prefetch="intent"
                    />
                    <LiNavbarMobile
                      item="Regions"
                      href="/regions"
                      closeSidebar={closeSidebar}
                      prefetch="intent"
                    />
                    <LiNavbarMobile
                      item="Assistant"
                      href="/chatbot"
                      closeSidebar={closeSidebar}
                      prefetch="intent"
                    />
                  </motion.ul>
                </nav>

                {/* Sidebar Footer with animations */}
                <motion.div
                  className="p-4 border-t border-gray-200"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <div className="space-y-3">
                    <MotionLink
                      to="/favorites"
                      onClick={closeSidebar}
                      className="flex items-center gap-3 p-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                      whileHover={{ x: 5, color: "#dc2626" }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <FaRegHeart className="w-5 h-5" />
                      <span className="font-medium">
                        Favorites{favoritesCount ? ` (${favoritesCount})` : ""}
                      </span>
                    </MotionLink>

                    {user ? (
                      <div className="flex items-center gap-3 p-3 text-gray-700 rounded-lg">
                        <BsPerson className="w-5 h-5" />
                        <span className="font-medium truncate">
                          {user.name || user.email}
                        </span>
                      </div>
                    ) : (
                      <MotionLink
                        to="/login"
                        onClick={closeSidebar}
                        className="flex items-center gap-3 p-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                        whileHover={{ x: 5, color: "#0369a1" }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <BsPerson className="w-5 h-5" />
                        <span className="font-medium">Profile</span>
                      </MotionLink>
                    )}

                    {user ? (
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="block w-full rounded-lg border border-gray-300 px-4 py-3 text-center text-gray-700 font-medium"
                      >
                        Logout
                      </button>
                    ) : (
                      <MotionLink
                        to="/signup"
                        className="block w-full rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-3 text-center text-white font-medium shadow-lg"
                        onClick={closeSidebar}
                        whileHover={{
                          scale: 1.02,
                          boxShadow: "0 10px 25px rgba(79, 70, 229, 0.3)",
                          backgroundPosition: "right center",
                        }}
                        whileTap={{ scale: 0.98 }}
                        style={{
                          backgroundSize: "200% auto",
                        }}
                      >
                        Login / Sign Up
                      </MotionLink>
                    )}
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
