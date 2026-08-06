"use client";

import { useEffect } from "react";
import { useResearchStore } from "@/lib/store/useResearchStore";
import { useAuthStore } from "@/lib/store/useAuthStore";
import { researchClient } from "@/lib/api/researchClient";

export function StoreHydration() {
  useEffect(() => {
    Promise.resolve(useResearchStore.persist.rehydrate()).then(() => {});
    Promise.resolve(useAuthStore.persist.rehydrate()).then(() => {
      useAuthStore.getState().setHydrated();
      if (useAuthStore.getState().token) {
        researchClient.fetchRuns().then((runs) => {
          useResearchStore.getState().hydrateRuns(runs);
        });
      }
    });
  }, []);
  return null;
}
