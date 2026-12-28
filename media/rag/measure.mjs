import { execFileSync } from "node:child_process";
import {
  mkdtempSync,
  readFileSync,
  cpSync,
  rmSync,
  readdirSync,
} from "node:fs";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
const cwd = mkdtempSync(tmpdir() + "/rag-query-");
try {
  for (const f of ["src", "config", "main.kujo", "handbook"])
    cpSync(f === "handbook" ? f : "../../" + f, cwd + "/" + f, {
      recursive: true,
    });
  const run = (...args) =>
    JSON.parse(
      execFileSync("kujo", ["run", "main.kujo", "--", ...args], {
        cwd,
        encoding: "utf8",
        env: { PATH: process.env.PATH, HOME: cwd, KUJO_RAG_TOP_K: "1" },
      }),
    );
  const { stats, summary, ok } = run("ingest", "--path", "handbook");
  assert(ok && stats.docs_loaded === 10 && summary.provider === "hash");
  const files = readdirSync("handbook").sort();
  function ask(question, file, day) {
    const { answer, citations, count } = run("query", "--question", question);
    assert.equal(citations.length, 1);
    const { path, line_start, line_end, snippet } = citations[0];
    assert.equal(path, "handbook/" + file + ".md");
    const source = readFileSync(path, "utf8").split("\n");
    assert.equal(line_start, 1);
    assert.equal(line_end, source.length);
    assert.equal(snippet.trim(), source.join("\n").trim());
    assert(source[2].endsWith(day + ".") && answer.includes(source[2]));
    return { question, answer, count, path, line_start, line_end, source };
  }
  console.log(
    JSON.stringify(
      {
        files,
        stats,
        provider: summary.provider,
        chunks: summary.chunks,
        speaker: ask("When are speaker slides due?", "speakers", "May 12"),
        poster: ask("What is the poster deadline?", "posters", "May 8"),
      },
      null,
      2,
    ),
  );
} finally {
  rmSync(cwd, { recursive: true, force: true });
}
