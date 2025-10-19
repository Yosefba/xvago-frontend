import { useEffect, useRef, useCallback } from "react";
import { EnrichedApiHotel } from "../../types/booking-api";

export const useBackButtonHandler = ({
  selectedHotel,
  clientSecret,
  handleBackFromPayment,
  handleBackFromDetail,
  setOpen,
}: {
  selectedHotel?: EnrichedApiHotel | null;
  clientSecret?: string;
  handleBackFromPayment: () => void;
  handleBackFromDetail: () => void;
  setOpen: (v: boolean) => void;
}) => {
  // -----------------------------------------------------------------
  // 2️⃣  Guard against re‑entrancy (spam → multiple popstates)
  // -----------------------------------------------------------------
  const isProcessingRef = useRef(false);

  const backHandler = useCallback(() => {
    if (isProcessingRef.current) return;   // ignore extra presses
    isProcessingRef.current = true;

    // Decide which action to run
    const action = clientSecret
      ? handleBackFromPayment
      : selectedHotel
      ? handleBackFromDetail
      : () => setOpen(false);

    // Run the chosen action **synchronously** if possible
    // (most of these are either navigation or a state update)
    action();

    // Make sure we reset the flag *after* React has flushed the update.
    // Using `setTimeout(..., 0)` queues it after the current event loop.
    setTimeout(() => {
      isProcessingRef.current = false;
    }, 0);
  }, [
    clientSecret,
    selectedHotel,
    handleBackFromPayment,
    handleBackFromDetail,
    setOpen,
  ]);

  // -----------------------------------------------------------------
  // 3️⃣  Attach a single stable listener
  // -----------------------------------------------------------------
  useEffect(() => {
    const listener = (e: PopStateEvent) => {
      backHandler();
    };

    window.addEventListener("popstate", listener);
    return () => window.removeEventListener("popstate", listener);
  }, [backHandler]); // <-- only changes if the *logic* inside changes
};
