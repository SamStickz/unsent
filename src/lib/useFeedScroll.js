import { useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { getFeedPosition } from "./conversationNavigation";

export function useFeedScroll(ready) {
  const location = useLocation();
  useLayoutEffect(() => {
    if (!ready) return;
    const frame = requestAnimationFrame(() => window.scrollTo({ top: getFeedPosition(location.pathname + location.search), behavior: "instant" }));
    return () => cancelAnimationFrame(frame);
  }, [ready, location.key, location.pathname, location.search]);
}
