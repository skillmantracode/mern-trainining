import { useCallback, useEffect, useRef, useState } from "react";

import { getNotices } from "../../services/api";
import {
  NOTICES_CHANGED_EVENT,
  selectPublicNotices,
} from "./noticeUtils";

export function usePublicNotices() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const requestIdRef = useRef(0);
  const mountedRef = useRef(true);

  const fetchNotices = useCallback(async ({ silent = false } = {}) => {
    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;

    try {
      const res = await getNotices();

      if (requestId !== requestIdRef.current || !mountedRef.current) {
        return;
      }

      if (res?.success) {
        setNotices(selectPublicNotices(res.notices));
        setError("");
      } else if (!silent) {
        setNotices([]);
        setError(res?.message || "Unable to load notices");
      }
    } catch (err) {
      if (requestId !== requestIdRef.current || !mountedRef.current) {
        return;
      }

      if (!silent) {
        setNotices([]);
        setError(err.response?.data?.message || "Failed to load notices");
      }
    } finally {
      if (
        requestId === requestIdRef.current &&
        mountedRef.current
      ) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => fetchNotices());
  }, [fetchNotices]);

  useEffect(() => {
    const refresh = () => fetchNotices({ silent: true });

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        refresh();
      }
    };

    window.addEventListener("focus", refresh);
    window.addEventListener(NOTICES_CHANGED_EVENT, refresh);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("focus", refresh);
      window.removeEventListener(NOTICES_CHANGED_EVENT, refresh);
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [fetchNotices]);

  return {
    notices,
    loading,
    error,
    refresh: () => fetchNotices({ silent: true }),
  };
}
