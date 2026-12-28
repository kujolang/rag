import { createCanvas, loadImage } from "@napi-rs/canvas";
import { readFileSync, writeFileSync } from "node:fs";
import { once } from "node:events";
import { logo } from "./brand.mjs";

const W = 1920,
  H = 1080,
  canvas = createCanvas(W, H),
  c = canvas.getContext("2d");
const hero = await loadImage("hero.webp");
const proof = JSON.parse(readFileSync("proof.json", "utf8"));
const ink = "#090909",
  white = "#fff",
  gray = "#dedede";
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => 1 - (1 - clamp(x)) ** 4;
function box(x, y, w, h, col = ink) {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
}
function text(str, x, y, size, col = ink, align = "left") {
  c.font = size + 'px "Departure Mono"';
  c.fillStyle = col;
  c.textAlign = align;
  c.fillText(String(str), x, y);
}
function tag(str, x, y, size = 40) {
  c.font = size + 'px "Departure Mono"';
  box(x, y, c.measureText(str).width + 42, size + 32);
  text(str, x + 21, y + size + 8, size, white);
}
function title(t, end) {
  // Reveal the website's print in alternating bands.
  for (let i = 0; i < 54; i++) {
    const x = 1920 * (1 - ease((t - 0.12 * (i % 3) - 0.003 * i) / 0.7));
    c.save();
    c.beginPath();
    c.rect(x, 20 * i, 1920, 20);
    c.clip();
    c.drawImage(hero, 0, 0, W, H);
    c.restore();
  }
  const grad = c.createLinearGradient(920, 0, 1250, 0);
  grad.addColorStop(0, white);
  grad.addColorStop(1, "rgba(255,255,255,0)");
  box(0, 0, 1250, H, grad);
  const y = 439 + 92 * (1 - ease(t / 0.57));
  if (end) logo(c, 112, y - 111, 118);
  else tag("KUJO  /  LOCAL RETRIEVAL", 111, 180, 33);
  text("RAG", end ? 261 : 103, y, end ? 148 : 202);
  if (t > 0.26) {
    if (end) {
      tag("github.com/kujolang/rag", 112, 551, 39);
      text("BUILT WITH KUJO", 113, 759, 37);
    } else {
      text("Get the answer.", 111, 600, 73);
      tag("Check the source.", 110, 661, 59);
      text("FILE   +   LINE NUMBERS", 111, 884, 40);
    }
  }
}
function heading(a, b) {
  text(a, 107, 114, 37);
  text(b, 1813, 114, 34, ink, "right");
  box(110, 151, 1700, 4);
}
const { speaker, poster, files } = proof;
function center(s, y, size = 54, col = ink) {
  text(s, 960, y, size, col, "center");
}
function calendar(i, u, answer) {
  const x = 258 + i * 772,
    y = 374 + 720 * (1 - ease((u - 0.25 * i) / 0.7));
  box(x + 14, y + 15, 615, 506);
  box(x, y, 615, 506);
  box(x + 5, y + 112, 605, 389, white);
  text(
    answer ? (i ? "SLIDES" : "POSTERS") : "MAY",
    x + 308,
    y + 76,
    52,
    white,
    "center",
  );
  text(i ? "12" : "08", x + 308, y + 403, 270, ink, "center");
  for (let k = 0; k < 2; k++) box(x + 95 + k * 395, y - 34, 30, 54);
}
function terminal(s, u) {
  box(110, 230, 1700, 168);
  text("$ " + s.slice(0, Math.floor(u * 43)), 158, 338, 51, white);
}
async function draw(t) {
  box(0, 0, W, H, white);
  if (t < 4 || t >= 45) return title(t < 4 ? t : t - 45, t >= 45);
  let u = t % 4;
  if (t < 8) {
    heading("SAMPLE HANDBOOK", "01   /   QUESTION");
    center(speaker.question, 283, 67);
    calendar(0, u);
    calendar(1, u);
  } else if (t < 12) {
    heading("handbook/", "10   /   MARKDOWN FILES");
    files.forEach((f, i) => {
      let x = 110 + 855 * (i % 2),
        y =
          224 +
          155 * Math.floor(i / 2) +
          900 * (1 - ease((u - 0.09 * i) / 0.58));
      box(x, y, 826, 128, gray);
      box(x, y, 114, 128);
      text(String(i + 1).padStart(2, "0"), x + 26, y + 83, 47, white);
      text(f, x + 161, y + 84, 47);
    });
  } else if (t < 16) {
    heading("AGENT   /   LOCAL INDEX", "02   /   INGEST");
    terminal("kujo run main.kujo -- ingest --path handbook", u);
    [
      ["docs_loaded", proof.stats.docs_loaded],
      ["chunks", proof.chunks],
      ["provider", proof.provider],
    ].forEach(([s, v], i) => {
      let x = 110 + 574 * i;
      if (u > 1 + i * 0.34) {
        box(x, 500, 547, 399, gray);
        text(s, x + 35, 597, 46);
        text(v, x + 35, 825, 146);
      }
    });
  } else if (t < 20) {
    heading("AGENT   /   RESULT LIMIT", "03   /   CONFIG");
    terminal("export KUJO_RAG_TOP_K=1", u);
    files.forEach((f, i) => {
      const x = 114 + 169 * i,
        y = 553 + ease((u - 0.48 - i * 0.07) / 0.92) * (i ? 670 : 0);
      box(x, y, 146, 236, i ? gray : ink);
      for (let j = 0; j < 5; j++)
        box(x + 21, y + 40 + j * 32, j === 4 ? 62 : 101, 9, i ? ink : white);
    });
    if (u > 1.82) text("Return one match.", 347, 708, 101);
  } else if (t < 28) {
    const v = t - 21;
    if (v >= 0) {
      const frame = await loadImage(
        "frames/" + Math.min(119, Math.floor(v * 24)) + ".png",
      );
      c.drawImage(frame, 465, 45, 990, 990, 1010, 180, 840, 840);
    }
    heading("AGENT   /   QUERY", "04   /   RETRIEVAL");
    text(
      "$ kujo run main.kujo -- query " + String.fromCharCode(92),
      107,
      323,
      45,
    );
    text("  --question " + String.fromCharCode(92), 107, 413, 45);
    text(
      ('"' + speaker.question + '"').slice(
        0,
        Math.max(0, Math.floor((t - 20.28) * 30)),
      ),
      107,
      544,
      44,
    );
    if (v >= 0) {
      const order = [4, 5, 6, 7, 8, 9, 0, 1, 2, 3];
      order.forEach((id, i) => {
        let a = (i / 10 - 0.25) * Math.PI * 2,
          x = 1430 + 324 * Math.cos(a),
          y = 600 + 324 * Math.sin(a);
        const on = v >= 3.05 && i === 0;
        box(x - 40, y - 35, 80, 70, on ? ink : gray);
        text(
          String(id + 1).padStart(2, "0"),
          x,
          y + 14,
          39,
          on ? white : ink,
          "center",
        );
      });
      if (v >= 3.05) {
        tag("05   /   speakers.md", 110, 737, 54);
        text("count   " + speaker.count, 112, 940, 45);
      }
    }
  } else if (t < 32) {
    heading("citations[0]", "05   /   SOURCE");
    [
      ["path", speaker.path],
      ["line_start", speaker.line_start],
      ["line_end", speaker.line_end],
    ].forEach(([s, v], i) => {
      const y = 237 + i * 242;
      box(110, y, 1700 * ease((u - i * 0.28) / 0.6), 207, gray);
      if (u > i * 0.28 + 0.24) {
        text(s, 159, y + 129, 55);
        text(v, 1743, y + 129, 63, ink, "right");
      }
    });
  } else if (t < 36) {
    heading(speaker.path, "LINES 1–5");
    speaker.source.forEach((s, i) => {
      let y = 226 + 148 * i;
      box(110, y, 128, 138, gray);
      text(i + 1, 174, y + 87, 45, ink, "center");
      if (i === 2) box(246, y, 1564 * ease(u / 0.64), 138);
      text(s, 281, y + 87, 49, i === 2 && u > 0.28 ? white : ink);
    });
  } else if (t < 40) {
    heading("SECOND QUERY", "06   /   CROSS-CHECK");
    center(poster.question, 312, 72);
    tag(poster.path, 110, 466, 57);
    text(poster.source[2], 110, 757, 78);
    box(110, 808, 1450 * ease(u / 1.7), 10);
  } else {
    heading("AGENT REPLY   /   SAMPLE", "07   /   CITATION");
    center("Speaker slides are due", 375, 78);
    center("May 12", 697, 275);
    const w = 1200 * ease((t - 40) / 0.75);
    box(960 - w / 2, 794, w, 144);
    if (t > 40.38) center(speaker.path + "   /   line 3", 886, 52, white);
  }
}
if (process.argv.includes("preview")) {
  for (const t of [3, 7, 11, 15, 19, 23, 27, 31, 35, 39, 44, 47]) {
    await draw(t);
    writeFileSync(
      "preview" + String(t).padStart(2, "0") + ".png",
      canvas.toBuffer("image/png"),
    );
  }
} else
  for (let frame = 0; frame < 1152; frame++) {
    await draw(frame / 24);
    if (!process.stdout.write(canvas.data()))
      await once(process.stdout, "drain");
  }
