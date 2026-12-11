"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import type { WritingPost } from "@/content/writing";

const FILTERS = ["All", "What Just Happened in AI", "The AI Sketchbook", "Other articles"] as const;
type Filter = (typeof FILTERS)[number];

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Colombo" });
const no = (n: number | null) => (n ? `No. ${String(n).padStart(2, "0")}` : "");
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export default function WritingIndex({ posts }: { posts: WritingPost[] }) {
  const [filter, setFilter] = useState<Filter>("All");
  const news = posts.filter((p) => p.series === "What Just Happened in AI");
  const sketch = posts.filter((p) => p.series === "The AI Sketchbook");
  const other = posts.filter((p) => p.series === "Other articles");
  const show = (f: Filter) => filter === "All" || filter === f;
  const [latest, ...olderNews] = news;

  return (
    <>
      <div className="w-filters" role="group" aria-label="Filter the writing">
        {FILTERS.map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>

      {show("What Just Happened in AI") && news.length ? (
        <section className="w-series" aria-labelledby="w-news">
          <header className="w-series-head">
            <h2 id="w-news">What Just Happened in AI</h2>
            <p>The biggest AI story, explained. Tuesdays and Thursdays.</p>
          </header>
          {latest ? (
            <a className="w-lead" href={latest.link} {...ext}>
              {latest.cover ? <img src={latest.cover} alt="" width={1200} height={675} loading="lazy" decoding="async" /> : null}
              <span className="w-lead-copy">
                <span className="w-meta">Latest, {no(latest.number)}</span>
                <span className="w-title">{latest.title}</span>
                {latest.subtitle ? <span className="w-sub">{latest.subtitle}</span> : null}
                <span className="w-meta">
                  {fmt(latest.date)}, {latest.readMinutes} min read
                </span>
                <span className="w-read">Read on Medium</span>
              </span>
            </a>
          ) : null}
          {olderNews.length ? (
            <ul className="w-list">
              {olderNews.map((p) => (
                <li key={p.link}>
                  <a href={p.link} {...ext}>
                    {p.cover ? <img className="w-thumb" src={p.cover} alt="" width={160} height={120} loading="lazy" decoding="async" /> : null}
                    <span className="w-meta">{no(p.number)}</span>
                    <span className="w-title-s">{p.title}</span>
                    <span className="w-meta">
                      {fmt(p.date)}, {p.readMinutes} min read
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      {show("The AI Sketchbook") && sketch.length ? (
        <section className="w-series" aria-labelledby="w-sketch">
          <header className="w-series-head">
            <h2 id="w-sketch">The AI Sketchbook</h2>
            <p>A baker, a data scientist, one AI idea. Every Sunday.</p>
          </header>
          <ul className="w-grid">
            {sketch.map((p) => (
              <li key={p.link}>
                <a className="w-card" href={p.link} {...ext}>
                  {p.cover ? <img src={p.cover} alt="" width={800} height={600} loading="lazy" decoding="async" /> : null}
                  <span className="w-meta">{no(p.number)}</span>
                  <span className="w-title-s">{p.title}</span>
                  {p.subtitle ? <span className="w-sub">{p.subtitle}</span> : null}
                  <span className="w-meta">{fmt(p.date)}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {show("Other articles") && other.length ? (
        <section className="w-series" aria-labelledby="w-other">
          <header className="w-series-head">
            <h2 id="w-other">Other articles</h2>
            <p>The people and ideas behind modern computing and AI.</p>
          </header>
          <ul className="w-grid">
            {other.map((p) => (
              <li key={p.link}>
                <a className="w-card" href={p.link} {...ext}>
                  {p.cover ? <img src={p.cover} alt="" width={800} height={600} loading="lazy" decoding="async" /> : null}
                  <span className="w-title-s">{p.title}</span>
                  {p.subtitle ? <span className="w-sub">{p.subtitle}</span> : null}
                  <span className="w-meta">
                    {fmt(p.date)}, {p.readMinutes} min read
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
