// Rachel's AI writing on Medium, kept in writing.json by
// scripts/fetch-writing.ts (run daily by the deploy workflow).
import data from "./writing.json";

export type WritingPost = {
  link: string;
  title: string;
  subtitle: string;
  date: string;
  readMinutes: number;
  cover: string | null;
  series: "What Just Happened in AI" | "The AI Sketchbook" | "Other articles";
  number: number | null;
  tags: string[];
};

export const writing = data as WritingPost[];
export const MEDIUM_URL = "https://medium.com/@rachelcooray";

// Medium and the Writing page stay hidden until Rachel turns them on.
export const SHOW_WRITING = false;
