/**
 * Pulls Rachel's AI writing from her Medium feed into src/content/writing.json.
 *
 *   npx tsx scripts/fetch-writing.ts
 *
 * The feed only holds the last 10 or so posts, so new posts are MERGED into
 * the committed archive (keyed by link) and old ones are never deleted. If the
 * fetch fails, the archive is left as it is and the build still runs.
 * Only published posts appear in the feed, so scheduled posts never show.
 * Fiction never appears: anything that is not about AI, data or computing is
 * filtered out.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const FEED = "https://medium.com/feed/@rachelcooray";
const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "src", "content", "writing.json");

export type Post = {
  link: string;
  title: string;
  subtitle: string;
  date: string; // ISO
  readMinutes: number;
  cover: string | null;
  series: "What Just Happened in AI" | "The AI Sketchbook" | "Other articles";
  number: number | null;
  tags: string[];
};

const decode = (s: string) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
const text = (html: string) => decode(decode(html).replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
// The site never shows em dashes: turn any into a comma.
const noDash = (t: string) => t.replace(/\s*\u2014\s*/g, ", ");
const tag = (item: string, name: string) => item.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`))?.[1] ?? "";

// Defensive: only AI, data and computing writing belongs here. Fiction never.
const NOT_ALLOWED = /\b(fiction|short-story|short-stories|poetry|poem|novel|romance|fantasy|thriller|creative-writing|storytelling)\b/i;
const ON_TOPIC = /\b(ai|artificial-intelligence|machine-learning|data|data-science|llm|chatgpt|nlp|technology|programming|computer|computing|cybersecurity|cryptography|privacy|internet|information-retrieval|search-engines|women-in-tech|algorithm)/i;

export function parse(xml: string): Post[] {
  const items = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];
  const posts: Post[] = [];
  for (const it of items) {
    const title = text(tag(it, "title"));
    const link = text(tag(it, "link")).split("?")[0];
    const date = new Date(text(tag(it, "pubDate"))).toISOString();
    const html = decode(tag(it, "content:encoded"));
    const tags = [...it.matchAll(/<category>([\s\S]*?)<\/category>/g)].map((m) => text(m[1]).toLowerCase());
    if (!title || !link) continue;
    if (tags.some((t) => NOT_ALLOWED.test(t)) || NOT_ALLOWED.test(title)) continue;
    if (!tags.some((t) => ON_TOPIC.test(t)) && !ON_TOPIC.test(text(html).slice(0, 2000).toLowerCase())) continue;

    const body = text(html);
    const head = body.slice(0, 120);
    const m = head.match(/(What Just Happened in AI|The AI Sketchbook)\s*[·•,-]?\s*(?:№|No\.?|#)\s*0*(\d+)/i);
    const series = m ? (m[1].toLowerCase().startsWith("what") ? "What Just Happened in AI" : "The AI Sketchbook") : "Other articles";
    // Subtitle: Medium's first <h4> when there is one, else the first sentence
    // of the first real paragraph, skipping the series line and the series'
    // standing intro ("New here? ...", "Meet the cast. ...").
    const h4 = text(html.match(/<h4[^>]*>([\s\S]*?)<\/h4>/)?.[1] ?? "");
    const paras = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((x) => text(x[1]));
    const firstReal = paras.find((p) => p.length >= 40 && !/(What Just Happened in AI|The AI Sketchbook)\s*[·•]/i.test(p) && !/^(New here\?|Meet the cast\.)/i.test(p)) ?? "";
    const firstSentence = (firstReal.match(/^.{20,220}?[.!?](?=\s|$)/)?.[0] ?? firstReal.slice(0, 200)).trim();
    const subtitle = (h4 && h4 !== title ? h4 : firstSentence).slice(0, 220);
    const cover = html.match(/<img[^>]+src="([^"]+)"/)?.[1] ?? null;
    const words = body.split(/\s+/).filter(Boolean).length;
    posts.push({ link, title: noDash(title), subtitle: noDash(subtitle), date, readMinutes: Math.max(1, Math.round(words / 230)), cover, series, number: m ? Number(m[2]) : null, tags });
  }
  return posts;
}

export function merge(archive: Post[], fresh: Post[]) {
  const byLink = new Map(archive.map((p) => [p.link, p]));
  for (const p of fresh) byLink.set(p.link, { ...byLink.get(p.link), ...p });
  return [...byLink.values()].sort((a, b) => b.date.localeCompare(a.date));
}

async function main() {
  const archive: Post[] = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : [];
  let xml = "";
  try {
    const r = await fetch(FEED, { headers: { "User-Agent": "rachelcooray.com writing sync" } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    xml = await r.text();
  } catch (e) {
    console.warn(`Medium feed unavailable (${(e as Error).message}). Keeping the existing archive of ${archive.length} posts.`);
    return;
  }
  const fresh = parse(xml);
  const merged = merge(archive, fresh);
  const next = JSON.stringify(merged, null, 2) + "\n";
  const prev = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
  if (next !== prev) writeFileSync(OUT, next);
  console.log(`${fresh.length} posts in the feed, ${merged.length} in the archive${next === prev ? " (no change)" : ""}.`);
  for (const p of merged) console.log(`  ${p.date.slice(0, 10)}  ${p.series.padEnd(24)} ${p.number ? `No. ${String(p.number).padStart(2, "0")}` : "      "}  ${p.readMinutes} min  ${p.title}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
