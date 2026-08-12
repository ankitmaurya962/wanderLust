import React, { useEffect, useState } from "react";
import API from "../utils/api";
import { useNavigate, useLocation } from "react-router-dom";
import ListingCard from "../components/ListingCard";
import CategoryBar from "../components/CategoryBar";
import Navbar from "../components/Navbar";
import notifications from "../utils/notifications";
import { FaRegCompass } from "react-icons/fa";
import { motion } from "framer-motion";

const Index = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);

  const place = queryParams.get("place");
  const category = queryParams.get("category");

  useEffect(() => {
    const controller = new AbortController();

    const fetchListings = async () => {
      const toastId = notifications.loading("listings-fetch", "Fetching listings...");

      try {
        setLoading(true);

        const res = await API.get("/api/listings", {
          params: { place, category, page: 1, limit: 12 },
          signal: controller.signal,
        });

        setListings(res.data.listings);
        setHasMore(res.data.pagination.hasMore);
        notifications.dismiss(toastId);
      } catch (err) {
        notifications.dismiss(toastId);
        if (err.code !== "ERR_CANCELED") {
          console.error(err);
          setError("Failed to load listings");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchListings();

    return () => controller.abort();
  }, [place, category]);

  const loadMore = async () => {
    setLoadingMore(true);

    try {
      const nextPage = Math.floor(listings.length / 12) + 1;
      const res = await API.get("/api/listings", {
        params: { place, category, page: nextPage, limit: 12 },
      });

      setListings((current) => [...current, ...res.data.listings]);
      setHasMore(res.data.pagination.hasMore);
    } catch (err) {
      console.error(err);
      notifications.apiError("listings-more", err, "Failed to load more listings");
    } finally {
      setLoadingMore(false);
    }
  };

  // Loading UI
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-black text-white">
        <FaRegCompass className="text-5xl text-yellow-400 animate-spin" />
        <p className="text-sm tracking-wide text-gray-300">Loading...</p>
      </div>
    );
  }

  // Error UI
  if (error) {
    return (
      <div className="h-screen flex items-center justify-center bg-black">
        <h2 className="text-red-400 text-lg">{error}</h2>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navbar */}
      <Navbar />

      {/* Content */}
      <div className="pt-24 px-6 md:px-12 pb-10">
        {/* Category Bar */}
        <div className="mb-8">
          <CategoryBar />
        </div>

        {/* Heading */}
        <h2 className="text-2xl font-semibold mb-6">Explore Places</h2>

        {/* Listings Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {listings.length > 0 ? (
            listings.map((list, index) => (
              <motion.div
                key={list._id}
                className="bg-white/5 backdrop-blur-md rounded-xl overflow-hidden hover:scale-105 transition cursor-pointer border border-white/10"
                onClick={() => navigate(`/listings/${list._id}`)}
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.35, delay: (index % 12) * 0.04, ease: "easeOut" }}
              >
                <ListingCard list={list} />
              </motion.div>
            ))
          ) : (
            <p className="col-span-full text-center text-gray-400">
              No listings found
            </p>
          )}
        </div>

        {hasMore && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={loadMore}
              disabled={loadingMore}
              className="rounded-full bg-yellow-400 px-6 py-3 font-semibold text-black transition hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loadingMore ? "Loading..." : "Load more"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;
