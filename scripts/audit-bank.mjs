import { dimensions } from "../data.js";
import { pathToFileURL } from "node:url";

export function normalize(text) {
  return text.normalize("NFKC").replace(/[\p{P}\p{Z}\s]/gu, "");
}

function bigrams(text) {
  const chars = Array.from(normalize(text));
  return new Set(chars.slice(0, -1).map((c, i) => c + chars[i + 1]));
}

export function similarity(a, b) {
  const x = bigrams(a), y = bigrams(b);
  if (!x.size || !y.size) return 0;
  let overlap = 0;
  for (const gram of x) if (y.has(gram)) overlap++;
  return 2 * overlap / (x.size + y.size);
}

export function auditBank(bank, threshold = 0.48) {
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1) {
    throw new RangeError("threshold must be between 0 and 1");
  }
  const questions = bank.flatMap(axis => axis.items.map(q => ({
    ...q, axis: axis.id, topic: axis.name
  })));
  const pairs = [], duplicates = [], ids = new Set(), duplicateIds = [];
  const seen = new Map();
  for (const q of questions) {
    if (ids.has(q.id)) duplicateIds.push(q.id);
    ids.add(q.id);
    const key = normalize(q.text);
    if (seen.has(key)) duplicates.push([seen.get(key), q.id]);
    else seen.set(key, q.id);
  }
  for (let i = 0; i < questions.length; i++) {
    for (let j = i + 1; j < questions.length; j++) {
      const a = questions[i], b = questions[j];
      const value = similarity(a.text, b.text);
      if (value >= threshold) pairs.push({
        first: a.id, second: b.id, similarity: value,
        sameAxis: a.axis === b.axis, sameDirection: a.direction === b.direction,
        texts: [a.text, b.text]
      });
    }
  }
  pairs.sort((a, b) => b.similarity - a.similarity || a.first.localeCompare(b.first) || a.second.localeCompare(b.second));
  return {
    axes: bank.length, questions: questions.length, threshold,
    duplicateIds, duplicates,
    unbalancedAxes: bank.filter(a => a.items.filter(q => q.direction === -1).length !== 5 ||
      a.items.filter(q => q.direction === 1).length !== 5 || a.items.length !== 10).map(a => a.id),
    pairs
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const report = auditBank(dimensions);
  console.log(JSON.stringify(report, null, 2));
  if (report.duplicateIds.length || report.duplicates.length || report.unbalancedAxes.length) process.exitCode = 1;
}
