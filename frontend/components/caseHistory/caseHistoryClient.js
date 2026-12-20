"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { fetchCaseHistory } from "./caseHistoryService";
import CaseHistorySearchBar from "./caseHistorySearchBar";
import CaseHistorySkeleton from "./caseHistorySkeleton";
import CaseOverviewCards from "./caseOverviewCards";
import CaseTimelineCard from "./caseTimelineCard";

export default function CaseHistoryClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlId = (searchParams.get("id") || "").trim().toUpperCase();

  const [ticketId, setTicketId] = useState(urlId);
  const [caseData, setCaseData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const lastFetchedIdRef = useRef("");

  const loadHistory = useCallback(
    async (rawId, shouldUpdateUrl) => {
      const cleanId = rawId.trim().toUpperCase();
      if (!cleanId) return;

      lastFetchedIdRef.current = cleanId;
      setLoading(true);
      setError("");

      if (shouldUpdateUrl) {
        router.replace(`/dashboard/case-history?id=${encodeURIComponent(cleanId)}`, {
          scroll: false,
        });
      }

      try {
        const result = await fetchCaseHistory(cleanId);
        setCaseData(result);
      } catch (err) {
        setCaseData(null);
        setError(err.message || "Could not load case history.");
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  useEffect(() => {
    if (urlId && urlId !== lastFetchedIdRef.current) {
      setTicketId(urlId);
      loadHistory(urlId, false);
    }
  }, [urlId, loadHistory]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    loadHistory(ticketId, true);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <CaseHistorySearchBar
        ticketId={ticketId}
        onTicketIdChange={setTicketId}
        onSearchSubmit={handleSearchSubmit}
        loading={loading}
        error={error}
      />

      {loading && <CaseHistorySkeleton />}

      {!loading && caseData && (
        <div className="space-y-5">
          <CaseOverviewCards caseData={caseData} />
          <CaseTimelineCard history={caseData.history} />
        </div>
      )}
    </div>
  );
}
