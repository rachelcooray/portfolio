import type { Metadata } from "next";
import PageHead from "@/components/mag/PageHead";
import WritingIndex from "@/components/mag/WritingIndex";
import { notFound } from "next/navigation";
import { MEDIUM_URL, SHOW_WRITING, writing } from "@/content/writing";

export const metadata: Metadata = {
  title: "Writing",
  description: "Short, hand-drawn explainers on how AI works, and what sits behind the news.",
};

export default function Writing() {
  if (!SHOW_WRITING) notFound();
  return (
    <div className="wrap page writing-page">
      <PageHead folio="Writing, p. 31" title="I explain AI with drawings." dek="Short, hand-drawn explainers on how AI works, and what sits behind the news." />
      <p>
        <a className="btn" href={MEDIUM_URL} target="_blank" rel="noopener noreferrer">
          Follow on Medium
        </a>
      </p>
      <WritingIndex posts={writing} />
    </div>
  );
}
