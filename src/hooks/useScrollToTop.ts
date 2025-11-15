import { useEffect } from "react";

/**
 * Custom hook that smoothly scrolls to the top of the page when the component mounts
 */
export const useScrollToTop = () => {
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "smooth",
    });
  }, []);
};

