import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { ScrollToTop } from "@/components/ScrollToTop";

const Index = lazy(() => import("./pages/Index"));
const NotFound = lazy(() => import("./pages/NotFound"));
const StorePage = lazy(() => import("./pages/StorePage").then((m) => ({ default: m.StorePage })));
const PluginDetailPage = lazy(() => import("./pages/PluginDetailPage").then((m) => ({ default: m.PluginDetailPage })));
const CategoryPage = lazy(() => import("./pages/CategoryPage").then((m) => ({ default: m.CategoryPage })));
const AuthorPage = lazy(() => import("./pages/AuthorPage").then((m) => ({ default: m.AuthorPage })));
const ChartsPage = lazy(() => import("./pages/ChartsPage").then((m) => ({ default: m.ChartsPage })));
const GettingStartedPage = lazy(() => import("./pages/GettingStartedPage").then((m) => ({ default: m.GettingStartedPage })));
const NewsletterArchivePage = lazy(() => import("./pages/NewsletterArchivePage").then((m) => ({ default: m.NewsletterArchivePage })));
const NewsletterPage = lazy(() => import("./pages/NewsletterPage").then((m) => ({ default: m.NewsletterPage })));
const StateOfXrmPage = lazy(() => import("./pages/StateOfXrmPage").then((m) => ({ default: m.StateOfXrmPage })));

const WrappedPage = lazy(() => import("./pages/WrappedPage").then((m) => ({ default: m.WrappedPage })));
const WrappedStoryPage = lazy(() => import("./pages/WrappedStoryPage").then((m) => ({ default: m.WrappedStoryPage })));
const WrappedCardPage = lazy(() => import("./pages/WrappedCardPage").then((m) => ({ default: m.WrappedCardPage })));

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <ScrollToTop />
          <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
          <Routes>
            {/* Default to store view */}
            <Route path="/" element={<Navigate to="/store" replace />} />

            {/* Store routes */}
            <Route path="/store" element={<StorePage />} />
            <Route path="/store/plugin/:nugetId" element={<PluginDetailPage />} />
            <Route path="/store/category/:categoryId" element={<CategoryPage />} />
            <Route path="/store/author/:authorName" element={<AuthorPage />} />
            <Route path="/store/charts" element={<ChartsPage />} />

            {/* Getting Started guide */}
            <Route path="/getting-started" element={<GettingStartedPage />} />


            {/* Newsletter archive and month pages */}
            <Route path="/newsletter" element={<NewsletterArchivePage />} />
            <Route path="/newsletter/:month" element={<NewsletterPage />} />

            {/* State of XRM ecosystem stats */}
            <Route path="/state" element={<StateOfXrmPage />} />

            {/* Year in review */}
            <Route path="/2026" element={<WrappedStoryPage />} />
            <Route path="/2026/stats" element={<WrappedPage />} />
            <Route path="/2026/card/:cardId" element={<WrappedCardPage />} />

            {/* Feed view (original) */}
            <Route path="/feed" element={<Index />} />

            {/* Catch-all 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
