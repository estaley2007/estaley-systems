// Lab 8 eval runner. Run from app/:  npm run eval -- "label for this run" [max rows]
// Sends every row of specs/ai-eval.csv through the same prompt and model as the
// suggestions route, checks the result, prints pass/fail, and appends a summary to
// specs/ai-eval-results.md. Reads GEMINI_API_KEY from .env.local (never printed).
import { readFileSync, appendFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { RESPONSE_SCHEMA, SYSTEM_INSTRUCTION } from "../src/prompts/suggestions.ts";
import { getUsableSuggestions } from "../src/lib/suggestions.ts";

const MODEL = "gemini-3.6-flash"; // same as src/lib/gemini.ts
const URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
const CSV_PATH = "../specs/ai-eval.csv";
const RESULTS_PATH = "../specs/ai-eval-results.md";
const SERVICES = ["Netflix", "Hulu", "Disney+"];

type Row = { id: string; input: string; expected: string; check: string };

function parseCsv(text: string): Row[] {
  const lines: string[][] = [];
  let field = "", row: string[] = [], quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field); lines.push(row); row = []; field = ""; }
    else if (c !== "\r") field += c;
  }
  if (field || row.length) { row.push(field); lines.push(row); }
  return lines.slice(1).filter((l) => l.length >= 4)
    .map(([id, input, expected, check]) => ({ id, input, expected, check }));
}

async function callModel(input: string) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is missing from app/.env.local");
  const res = await fetch(URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
      contents: [{ role: "user", parts: [{ text: JSON.stringify({ selectedServices: SERVICES, viewerMood: input }) }] }],
      generationConfig: { responseMimeType: "application/json", responseSchema: RESPONSE_SCHEMA },
    }),
  });
  if (!res.ok) throw new Error(`status ${res.status}`);
  const data = await res.json();
  const text = (data?.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? "").join("");
  const usage = data?.usageMetadata ?? {};
  return {
    suggestions: getUsableSuggestions(JSON.parse(text)),
    inTokens: usage.promptTokenCount ?? 0,
    outTokens: (usage.candidatesTokenCount ?? 0) + (usage.thoughtsTokenCount ?? 0),
  };
}

function grade(row: Row, s: { type: string; title: string }[]): { pass: boolean; got: string } {
  if (row.check === "majority type") {
    const movies = s.filter((x) => x.type === "movie").length;
    const got = movies * 2 > s.length ? "movie" : movies * 2 < s.length ? "show" : "tie";
    return { pass: got === row.expected, got: `${got} (${movies} movies / ${s.length - movies} shows)` };
  }
  if (row.check === "at least N usable") {
    return { pass: s.length >= Number(row.expected), got: `${s.length} usable` };
  }
  return { pass: false, got: `unknown check "${row.check}"` };
}

const label = process.argv[2] ?? "run";
const maxRows = Number(process.argv[3] ?? Infinity);
const rows = parseCsv(readFileSync(CSV_PATH, "utf8")).slice(0, maxRows);
let passed = 0, inTokens = 0, outTokens = 0;
const lines: string[] = [];

for (const row of rows) {
  let pass = false, got = "";
  try {
    const r = await callModel(row.input);
    inTokens += r.inTokens; outTokens += r.outTokens;
    ({ pass, got } = grade(row, r.suggestions));
    got += `; first: ${r.suggestions.slice(0, 3).map((x) => x.title).join(", ")}`;
  } catch (e) {
    got = `error: ${(e as Error).message}`;
  }
  if (pass) passed++;
  const line = `| ${row.id} | ${pass ? "PASS" : "FAIL"} | ${row.check}: ${row.expected} | ${got.replace(/\|/g, "/")} |`;
  console.log(line);
  lines.push(line);
}

let commit = "uncommitted";
try {
  // Finds the commit whose version of the prompt file matches the one on disk right now.
  const sh = (cmd: string) => execSync(cmd, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  const onDisk = sh("git hash-object src/prompts/suggestions.ts");
  for (const c of sh("git log --format=%h -- src/prompts/suggestions.ts").split("\n")) {
    if (c && sh(`git rev-parse ${c}:app/src/prompts/suggestions.ts`) === onDisk) { commit = c; break; }
  }
} catch {}
const date = new Date().toISOString().slice(0, 10);
const summary = `Score: ${passed}/${rows.length}. Tokens: ${inTokens} in, ${outTokens} out (avg ${Math.round(inTokens / rows.length)} in / ${Math.round(outTokens / rows.length)} out per call).`;
console.log(summary);

appendFileSync(RESULTS_PATH, `\n## ${date} · ${label} · prompt commit ${commit} · ${MODEL}\n\n${summary}\n\n| id | result | check | got |\n|---|---|---|---|\n${lines.join("\n")}\n`);
