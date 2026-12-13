import React, { lazy, Suspense } from "react";
import "./App.css";

// LOCAL COMPONENTS
import "./index.css";
import MainLayout from "./layouts/MainLayout";
import { LoadingSection } from "./features/browser";
import Home from "./pages/Home";

// EXTERNAL COMPONENTS
import { ThemeProvider } from "@mui/material/styles";
import { QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route } from "react-router-dom";
import { CssBaseline } from "@mui/material";
import { theme } from "./styles/theme";

// PAGES
const BrowserPage = lazy(() => import("./pages/BrowserPage"));
const ProductDetails = lazy(() => import("./pages/productDetails"));
const SignupPage = lazy(() => import("./pages/SignupPage"));
const SigninPage = lazy(() => import("./pages/SigninPage"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage"));
const FavoritesPage = lazy(() => import("./pages/FavoritesPage"));
const Chatbot = lazy(() => import("./pages/Chatbot"));
const SellPage = lazy(() => import("./pages/SellPage"));
const RegionsPage = lazy(() => import("./pages/RegionsPage"));

// FUNCTIONS
import { queryClient } from "./lib/queryClient";
import AuthLayout from "./layouts/AuthLayout";

function Fallback() {
  return <LoadingSection isAllPage={true} variant="!min-h-screen" />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="*" element={<Home />} />

            <Route
              path="/buy"
              element={
                <Suspense fallback={<Fallback />}>
                  <BrowserPage mode="FOR_SALE" />
                </Suspense>
              }
            />
            <Route
              path="/rent"
              element={
                <Suspense fallback={<Fallback />}>
                  <BrowserPage mode="FOR_RENT" />
                </Suspense>
              }
            />
            <Route
              path="/product-details"
              element={
                <Suspense fallback={<Fallback />}>
                  <ProductDetails />
                </Suspense>
              }
            />
            <Route
              path="/product-details/:id"
              element={
                <Suspense fallback={<Fallback />}>
                  <ProductDetails />
                </Suspense>
              }
            />
            <Route
              path="/sell"
              element={
                <Suspense fallback={<Fallback />}>
                  <SellPage />
                </Suspense>
              }
            />
            <Route
              path="/regions"
              element={
                <Suspense fallback={<Fallback />}>
                  <RegionsPage />
                </Suspense>
              }
            />
            <Route
              path="/favorites"
              element={
                <Suspense fallback={<Fallback />}>
                  <FavoritesPage />
                </Suspense>
              }
            />
          </Route>

          <Route path="/" element={<AuthLayout />}>
            <Route
              path="/signup"
              element={
                <Suspense fallback={<Fallback />}>
                  <SignupPage />
                </Suspense>
              }
            />
            <Route
              path="/login"
              element={
                <Suspense fallback={<Fallback />}>
                  <SigninPage />
                </Suspense>
              }
            />
            <Route
              path="/resetpassword"
              element={
                <Suspense fallback={<Fallback />}>
                  <ResetPasswordPage />
                </Suspense>
              }
            />
            <Route
              path="/chatbot"
              element={
                <Suspense fallback={<Fallback />}>
                  <Chatbot />
                </Suspense>
              }
            />
          </Route>
        </Routes>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
