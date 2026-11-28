// Turns text from a class register (pasted, CSV, or read out of a PDF) into [{ name, className }].
// Tolerant on purpose: numbering, gender columns, headings and page numbers are dropped, and the school reviews the result before anything is created.
var HEAD = /^(name|names|student|students|pupil|pupils|register|class\s*list|list|surname|first\s*name|no\.?|s\/n|sn|#|gender|sex|dob|date|age|term|year|academic|school|teacher|total|page)\b/i;
var CLASSY = /^(class|classe|form|grade|year|basic|primary|prep|nursery|kg|kindergarten|jhs|jss|p\s?\d|b\s?\d)\b/i;
var GENDER = /^(m|f|male|female|boy|girl)$/i;

export function parseRegister(text, defaultClass) {
  var out = [], cls = defaultClass || "", lines = String(text || "").split(/\r?\n/);
  lines.forEach(function (raw) {
    var line = raw.replace(/\t/g, ",").replace(/\s{2,}/g, " ").trim();
    if (!line || /^\d+$/.test(line)) return;                       // blank or a page number
    var m = line.match(/^(?:class|classe)\s*[:\-]\s*(.+)$/i);        // "Class: Basic 3"
    if (m) { cls = m[1].trim(); return; }
    if (CLASSY.test(line) && !/,/.test(line) && line.split(" ").length <= 4 && /\d|[A-Z]\b|kg|nursery|prep/i.test(line) && !/[a-z]{3,}\s+[a-z]{3,}\s+[a-z]{3,}/i.test(line)) { cls = line.replace(/\s*(register|list)$/i, "").trim(); return; }
    if (/\b(school|academy|college|register|report|term)\b/i.test(line) && !/,/.test(line)) return;
    if (HEAD.test(line) && line.split(/[ ,]/).length <= 6 && !/^\d/.test(line)) return;
    var cells = line.split(",").map(function (c) { return c.trim(); }).filter(Boolean), name = "", rowClass = "";
    if (cells.length > 1) {                                         // CSV row: name[, class][, gender]
      cells = cells.filter(function (c) { return !/^\d+[.)]?$/.test(c) && !GENDER.test(c); });
      name = cells[0] || ""; rowClass = cells[1] && CLASSY.test(cells[1]) ? cells[1] : "";
    } else {
      var w = line.replace(/^\s*\d+\s*[.)\-:]?\s*/, "").split(" ").filter(function (x) { return !GENDER.test(x); });
      name = w.join(" ");
    }
    name = name.replace(/^\d+\s*[.)\-:]?\s*/, "").replace(/[^A-Za-zÀ-ÿ'’\-\. ]/g, "").replace(/\s+/g, " ").trim();
    var parts = name.split(" ");
    if (parts.length < 2 || parts.length > 6 || name.length < 4) return;   // a student needs at least two name parts
    out.push({ name: parts.map(function (w) { var x = (w === w.toUpperCase() && w.length > 1) ? w.toLowerCase() : w; return x.charAt(0).toUpperCase() + x.slice(1); }).join(" ").replace(/-([a-zà-ÿ])/g, function (m, c) { return "-" + c.toUpperCase(); }), className: rowClass || cls });
  });
  return out;
}

// Text lines out of a PDF with pdf.js, grouping words that share a baseline into one line.
export async function pdfToText(file) {
  var pdfjs = await import("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/pdf.worker.min.mjs";
  var pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise, text = "";
  for (var p = 1; p <= pdf.numPages; p++) {
    var items = (await (await pdf.getPage(p)).getTextContent()).items.filter(function (i) { return i.str && i.str.trim(); });
    var rows = {};
    items.forEach(function (i) { var y = Math.round(i.transform[5] / 3); (rows[y] = rows[y] || []).push(i); });
    Object.keys(rows).map(Number).sort(function (a, b) { return b - a; }).forEach(function (y) {
      text += rows[y].sort(function (a, b) { return a.transform[4] - b.transform[4]; }).map(function (i) { return i.str; }).join(" ") + "\n";
    });
  }
  return text;
}
