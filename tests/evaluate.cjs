"use strict";
const path = require("node:path");
const fixtures = require("./fixtures/messages.cjs");
function evaluate(analyze) {
  const result = {};
  for (const {label,text} of fixtures) {
    const status = analyze(text).status;
    const counts = result[label] ??= {total:0,elevated:0,review:0,"no-indicators":0,insufficient:0};
    counts.total++;
    counts[status]++;
  }
  const pos=result["scam-like"], neg=result.benign;
  const tp=pos.elevated+pos.review, fp=neg.elevated+neg.review;
  return {counts:result,warningThreshold:{truePositive:tp,falseNegative:pos.total-tp,falsePositive:fp,trueNegative:neg.total-fp,recall:tp/pos.total,falsePositiveRate:fp/neg.total},elevatedThreshold:{truePositive:pos.elevated,falseNegative:pos.total-pos.elevated,falsePositive:neg.elevated,trueNegative:neg.total-neg.elevated,recall:pos.elevated/pos.total,falsePositiveRate:neg.elevated/neg.total}};
}
if (require.main === module) {
  console.log("Synthetic comparison only; not a real-world accuracy estimate.");
  if (process.argv[2]) console.log("Baseline:",JSON.stringify(evaluate(require(path.resolve(process.argv[2])).analyze),null,2));
  console.log("Current:",JSON.stringify(evaluate(require("../analyzer.js").analyze),null,2));
}
module.exports={evaluate};
