"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { fetchCaseStatus } from "./dummyCaseData";
import StatusSearchHero from "./statusSearchHero";
import StatusResultView from "./statusResultView";

export default function CheckStatusClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlId = (searchParams.get("id") || "").trim().toUpperCase();

  const [ticketId, setTicketId] = useState(urlId);
  const [caseData, setCaseData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [scrollTick, setScrollTick] = useState(0);

  const searchTopRef = useRef(null);
  const resultSectionRef = useRef(null);
  const lastFetchedIdRef = useRef("");

  const loadCaseById = useCallback(
    async (rawId, shouldUpdateUrl) => {
      const cleanId = rawId.trim().toUpperCase();
      if (!cleanId) return;

      lastFetchedIdRef.current = cleanId;
      setLoading(true);
      setError("");

      if (shouldUpdateUrl) {
        router.replace(`/check-status?id=${encodeURIComponent(cleanId)}`, {
          scroll: false,
        });
      }

      try {
        const result = await fetchCaseStatus(cleanId);
        setCaseData(result);
        setScrollTick((prev) => prev + 1);
      } catch (err) {
        setCaseData(null);
        setError(err.message || "Could not retrieve ticket status.");
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  useEffect(() => {
    if (urlId && urlId !== lastFetchedIdRef.current) {
      setTicketId(urlId);
      loadCaseById(urlId, false);
    }
  }, [urlId, loadCaseById]);

  useEffect(() => {
    if (caseData && resultSectionRef.current) {
      resultSectionRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [caseData, scrollTick]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    loadCaseById(ticketId, true);
  }

  function handleScrollToSearch() {
    searchTopRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <main>
      <div ref={searchTopRef}>
        <StatusSearchHero
          ticketId={ticketId}
          onTicketIdChange={setTicketId}
          onSearchSubmit={handleSearchSubmit}
          loading={loading}
          error={error}
        />
      </div>

      <div ref={resultSectionRef} className="scroll-mt-16">
        <StatusResultView
          caseData={caseData}
          onScrollToSearch={handleScrollToSearch}
        />
      </div>
    </main>
  );
}
