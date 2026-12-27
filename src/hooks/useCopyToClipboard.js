import { useCallback, useEffect, useRef, useState } from "react";
import { copyText } from "../utils/clipboard";

/*
 * Copy-to-clipboard with feedback state.
 * status: "idle" | "copied" | "error". With resetAfter (ms) the status returns to
 * "idle" after that delay; without it the last result stays until the next copy.
 */
export default function useCopyToClipboard({ resetAfter } = {}) {
  const [status, setStatus] = useState("idle");
  const timeout = useRef(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timeout.current);
    };
  }, []);

  const copy = useCallback(
    async (text) => {
      clearTimeout(timeout.current);
      let result = "copied";
      try {
        await copyText(text);
      } catch {
        result = "error";
      }
      if (!mounted.current) return result;
      setStatus(result);
      if (resetAfter) {
        timeout.current = setTimeout(() => {
          if (mounted.current) setStatus("idle");
        }, resetAfter);
      }
      return result;
    },
    [resetAfter]
  );

  return { status, copy };
}
