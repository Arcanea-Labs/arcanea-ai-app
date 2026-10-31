/* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-expressions, @typescript-eslint/ban-ts-comment, @typescript-eslint/no-require-imports, @typescript-eslint/no-unsafe-function-type, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect, react-hooks/rules-of-hooks, react-hooks/purity, react-hooks/refs, react-hooks/static-components, react-hooks/immutability, react-hooks/preserve-manual-memoization, jsx-a11y/alt-text, @next/next/no-img-element, @next/next/no-html-link-for-pages, react/no-unescaped-entities */
"use client";

import { useEffect, useState } from "react";
import { LazyMotion, domAnimation, m } from "framer-motion";
import Link from "next/link";
import { FloatingOrbs } from "@/components/premium";
import {
  Shield,
  ArrowsClockwise,
  CheckCircle,
  Warning,
  Database,
  FileCode,
  ArrowLeft,
  FolderOpen
} from "@/lib/phosphor-icons";

interface StatusResponse {
  healthy: boolean;
  timestamp: string;
  sisRoot: string;
  contract: {
    ok: boolean;
    checked: string[];
    errors: string[];
  };
  vaults: {
    ok: boolean;
    counts: Record<string, number>;
    errors: string[];
    warnings: string[];
  };
}

export default function SisDashboardPage() {
  const [data, setData] = useState<StatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStatus = async () => {
    try {
      setRefreshing(true);
      const res = await fetch("/api/sis/status");
      if (!res.ok) {
        // Even if 500 status, try to parse JSON since healthy: false returns 500
        try {
          const json = await res.json();
          setData(json);
          setError(null);
          return;
        } catch {
          // Fall through to error state if JSON parse fails
        }
      }
      const json = await res.json();
      setData(json);
      setError(null);
    } catch (err: any) {
      setError(err.message || "Failed to load status");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.06,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100, damping: 15 } },
  };

  const getVaultInfo = (vaultName: string) => {
    switch (vaultName) {
      case "technical":
        return { desc: "Tech stacks, package structures, code schemas, compiler configs", color: "var(--arc-brand-atlantean-teal)" };
      case "strategic":
        return { desc: "Market positions, business models, timelines, strategy backlogs", color: "var(--arc-brand-arcanean-gold)" };
      case "creative":
        return { desc: "Manuscript chapters, drafts, media outputs, prompt configs", color: "var(--arc-fire)" };
      case "operational":
        return { desc: "Running routines, active logs, environment variables, live runs", color: "var(--arc-wind)" };
      case "wisdom":
        return { desc: "Core philosophies, values, lore guidelines, canon source of truth", color: "var(--arc-void)" };
      case "horizon":
        return { desc: "Future ideas, wishes, experimental pipelines, blue-sky concepts", color: "var(--arc-text-secondary)" };
      default:
        return { desc: "General starlight information vault", color: "var(--arc-brand-atlantean-teal)" };
    }
  };

  return (
    <LazyMotion features={domAnimation}>
      <div className="relative min-h-screen bg-[var(--arc-cosmic-void)] text-[var(--arc-text-primary)] font-sans overflow-x-hidden">
        <FloatingOrbs preset="aurora" className="pointer-events-none absolute inset-0 opacity-40" />

        {/* Back Link Header */}
        <div className="max-w-7xl mx-auto px-6 pt-12 flex items-center justify-between relative z-10">
          <Link
            href="/studio"
            className="flex items-center gap-2 text-sm text-[var(--arc-text-secondary)] hover:text-[var(--arc-text-primary)] transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" />
            Back to Studio Hub
          </Link>

          <button
            onClick={fetchStatus}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 bg-[rgba(255,255,255,0.03)] border border border-[rgba(255,255,255,0.08)] hover:bg-[rgba(255,255,255,0.06)] active:scale-95 transition-all text-xs font-semibold rounded-[var(--arc-radius-md)] text-[var(--arc-text-primary)] disabled:opacity-50"
          >
            <ArrowsClockwise className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh Status
          </button>
        </div>

        {/* Main Dashboard Content */}
        <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
          <div className="mb-12">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-[var(--arc-brand-atlantean-teal)] via-[var(--arc-brand-arcanean-gold)] to-[var(--arc-void)] bg-clip-text text-transparent mb-4">
              Starlight Central Command
            </h1>
            <p className="text-[var(--arc-text-secondary)] max-w-2xl text-base md:text-lg">
              Operational control and system health dashboard for the Starlight Intelligence System (SIS) and active memory vaults.
            </p>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <div className="w-12 h-12 border-2 border-[var(--arc-brand-atlantean-teal)] border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-[var(--arc-text-muted)] animate-pulse">Running system diagnostics...</p>
            </div>
          ) : error ? (
            <div className="p-6 bg-[rgba(255,107,53,0.05)] border border-[rgba(255,107,53,0.2)] rounded-[var(--arc-radius-lg)] backdrop-blur-md">
              <div className="flex items-center gap-3 text-[var(--arc-fire)] mb-2">
                <Warning className="w-6 h-6" />
                <h3 className="font-bold text-lg">Diagnostics Failure</h3>
              </div>
              <p className="text-sm text-[var(--arc-text-secondary)]">{error}</p>
            </div>
          ) : data ? (
            <m.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="space-y-8"
            >
              {/* Overall Status Bar */}
              <m.div
                variants={itemVariants}
                className={`p-6 border rounded-[var(--arc-radius-xl)] backdrop-blur-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-6 ${
                  data.healthy
                    ? "bg-[rgba(0,188,212,0.03)] border-[rgba(0,188,212,0.25)] shadow-[var(--arc-shadow-glow)]"
                    : "bg-[rgba(255,107,53,0.03)] border-[rgba(255,107,53,0.25)] shadow-[0_0_24px_rgba(255,107,53,0.15)]"
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-full ${data.healthy ? "bg-[rgba(0,188,212,0.1)] text-[var(--arc-brand-atlantean-teal)]" : "bg-[rgba(255,107,53,0.1)] text-[var(--arc-fire)]"}`}>
                    {data.healthy ? <CheckCircle className="w-8 h-8" /> : <Warning className="w-8 h-8" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs uppercase tracking-wider text-[var(--arc-text-muted)] font-mono">System Integrity</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                        data.healthy ? "bg-[rgba(0,188,212,0.2)] text-[var(--arc-brand-atlantean-teal)]" : "bg-[rgba(255,107,53,0.2)] text-[var(--arc-fire)]"
                      }`}>
                        {data.healthy ? "Nominal" : "Degraded"}
                      </span>
                    </div>
                    <h2 className="text-2xl font-bold mt-1 text-[var(--arc-text-primary)]">
                      {data.healthy ? "All services and vaults nominal." : "Action required: system checks failing."}
                    </h2>
                  </div>
                </div>

                <div className="flex flex-col text-right justify-center gap-1 font-mono text-xs text-[var(--arc-text-muted)] md:border-l md:border-[rgba(255,255,255,0.08)] md:pl-6">
                  <div>Checked: {new Date(data.timestamp).toLocaleString()}</div>
                  <div className="flex items-center gap-1 justify-end mt-1 text-[var(--arc-text-secondary)]">
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span>{data.sisRoot}</span>
                  </div>
                </div>
              </m.div>

              {/* Grid Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Vaults Column */}
                <div className="lg:col-span-2 space-y-6">
                  <h3 className="text-lg font-semibold text-[var(--arc-text-secondary)] flex items-center gap-2">
                    <Database className="w-5 h-5 text-[var(--arc-brand-atlantean-teal)]" />
                    Memory Vault Registry
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {Object.entries(data.vaults.counts).map(([name, count]) => {
                      const info = getVaultInfo(name);
                      return (
                        <div
                          key={name}
                          className="p-5 bg-[rgba(36,47,66,0.2)] border border-[rgba(255,255,255,0.06)] rounded-[var(--arc-radius-lg)] hover:border-[rgba(255,255,255,0.12)] transition-all flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-sm font-bold uppercase tracking-wide" style={{ color: info.color }}>
                                {name}
                              </span>
                              <span className="text-2xl font-black font-mono text-[var(--arc-text-primary)]">
                                {count}
                              </span>
                            </div>
                            <p className="text-xs text-[var(--arc-text-muted)] leading-relaxed mb-4">
                              {info.desc}
                            </p>
                          </div>
                          <div className="flex items-center justify-between text-[10px] font-mono text-[var(--arc-text-muted)] border-t border-[rgba(255,255,255,0.04)] pt-3">
                            <span>Format: JSONL</span>
                            <span className="text-[var(--arc-brand-atlantean-teal)] hover:underline cursor-pointer">
                              Explore Vault
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Configuration / Environment Health */}
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-[var(--arc-text-secondary)] flex items-center gap-2">
                    <Shield className="w-5 h-5 text-[var(--arc-brand-arcanean-gold)]" />
                    Configuration Integrity
                  </h3>

                  <div className="p-6 bg-[rgba(36,47,66,0.15)] border border-[rgba(255,255,255,0.05)] rounded-[var(--arc-radius-xl)] backdrop-blur-md space-y-6">
                    <div>
                      <h4 className="text-xs uppercase font-mono tracking-wider text-[var(--arc-text-muted)] mb-3">Checked System Assets</h4>
                      <div className="flex flex-wrap gap-2">
                        {data.contract.checked.map((file) => (
                          <div
                            key={file}
                            className="flex items-center gap-1.5 px-3 py-1 bg-[rgba(255,255,255,0.03)] border border-[rgba(255,255,255,0.06)] rounded-full text-xs"
                          >
                            <FileCode className="w-3.5 h-3.5 text-[var(--arc-brand-atlantean-teal)]" />
                            <span className="font-mono">{file}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-[rgba(255,255,255,0.05)] pt-6">
                      <h4 className="text-xs uppercase font-mono tracking-wider text-[var(--arc-text-muted)] mb-3">Integrity Reports</h4>
                      {data.contract.errors.length === 0 && data.vaults.errors.length === 0 ? (
                        <div className="flex items-start gap-2 text-xs text-[var(--arc-text-muted)]">
                          <CheckCircle className="w-4 h-4 text-[var(--arc-brand-atlantean-teal)] shrink-0 mt-0.5" />
                          <span>All configuration settings and database entries match canonical schemas perfectly.</span>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {data.contract.errors.map((err, idx) => (
                            <div key={`c-err-${idx}`} className="flex items-start gap-2 text-xs text-[var(--arc-fire)]">
                              <Warning className="w-4 h-4 shrink-0 mt-0.5" />
                              <span>{err}</span>
                            </div>
                          ))}
                          {data.vaults.errors.map((err, idx) => (
                            <div key={`v-err-${idx}`} className="flex items-start gap-2 text-xs text-[var(--arc-fire)]">
                              <Warning className="w-4 h-4 shrink-0 mt-0.5" />
                              <span>{err}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </m.div>
          ) : null}
        </div>
      </div>
    </LazyMotion>
  );
}
