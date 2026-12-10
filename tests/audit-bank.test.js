import test from "node:test";
import assert from "node:assert/strict";
import { dimensions } from "../data.js";
import { normalize, similarity, auditBank } from "../scripts/audit-bank.mjs";

test("normalization catches punctuation and whitespace variants", () => {
  assert.equal(normalize("ＡＢ， C。"), "ABC");
  assert.equal(similarity("公共政策。", "公共 政策"), 1);
  assert.equal(similarity("甲乙", "丙丁"), 0);
  assert.equal(similarity("", ""), 0);
});

test("audit distinguishes exact duplicates, directional pairs and structural failures", () => {
  const result = auditBank([{ id: "a", name: "test", items: [
    { id: "1", text: "公共政策应调整。", direction: -1 },
    { id: "2", text: "公共政策应调整", direction: 1 },
    { id: "2", text: "完全不同", direction: 1 }
  ] }]);
  assert.deepEqual(result.duplicates, [["1", "2"]]);
  assert.deepEqual(result.duplicateIds, ["2"]);
  assert.deepEqual(result.unbalancedAxes, ["a"]);
  assert.equal(result.pairs[0].sameDirection, false);
  assert.equal(result.pairs[0].sameAxis, true);
  assert.throws(() => auditBank([], -1), RangeError);
});

test("full pilot bank retains unique normalized texts, IDs and balanced directions", () => {
  const result = auditBank(dimensions);
  assert.equal(result.axes, 48);
  assert.equal(result.questions, 480);
  assert.deepEqual(result.duplicates, []);
  assert.deepEqual(result.duplicateIds, []);
  assert.deepEqual(result.unbalancedAxes, []);
  assert.ok(result.pairs.some(p => p.first === "d54-6" && p.second === "d54-10"));
  assert.ok(result.pairs.every(p => p.similarity >= result.threshold));
});
