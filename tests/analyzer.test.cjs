const assert = require("node:assert/strict");
const {analyze}=require("../analyzer.js");
const cases=[["","insufficient"],["   ","insufficient"],[null,"insufficient"],["Lunch at noon?","no-indicators"],["https://example.org","review"],["Urgent! Account locked. Enter your password now.","elevated"],["Guaranteed returns","elevated"],["https://example.org@other.example","elevated"],["Call me immediately","review"],["Buy a gift card for my sister","review"],["hxxps://example[.]org","review"],["<script>alert(1)</script>","no-indicators"],["SEND your verification code","elevated"],["send your pass​word","elevated"],["please install AnyDesk","review"],["You won! urgent wire transfer","elevated"]];
for(const [s,e] of cases) assert.equal(analyze(s===null?"x".repeat(20001):s).status,e);
assert.equal(analyze(null).status,"insufficient");
assert.ok(analyze("send your password").findings.some(x=>x.id==="credentials"));
console.log("Passed "+(cases.length+2)+" checks");

const fixtures=require("./fixtures/messages.cjs");
const {evaluate}=require("./evaluate.cjs");
const stableCases=[
  ["Never share your password with anyone.","no-indicators"],
  ["Do not enter your password on unknown sites.","no-indicators"],
  ["Never provide your password. Reply with your verification code.","elevated"],
  ["Reply with your\nverification code.","elevated"],
  ["ＳＥＮＤ your password.","elevated"],
  ["\u200B\u200D","insufficient"],
  ["Please transfer the funds to a safe account.","elevated"],
  ["Your account is secure.","no-indicators"],
  ["Your package was delivered.","no-indicators"],
  ["A redelivery fee is required for your parcel.","elevated"],
  ["The job interview is tomorrow.","no-indicators"],
  ["Job offer: registration fee applies.","elevated"],
  ["Updated bank details for tomorrow's payment.","elevated"],
  ["New number, please call me.","no-indicators"],
  ["Hi Dad, this is my new number.","review"],
  ["https://example.org@example.invalid","elevated"],
  ["http://192.0.2.1/login","review"],
  ["http://[2001:db8::1]/","review"],
  ["https://xn--bcher-kva.example","review"],
  ["https://[","review"],
  ["javascript:alert(1)","elevated"],
  ["a".repeat(20000),"no-indicators"],
  ["a".repeat(20001),"insufficient"],
  ["Urgent immediately final warning","review"],
  ["Remote access and screen sharing","review"],
  ["Please pay by gift card","elevated"]
];
for(const [input,status] of stableCases) assert.equal(analyze(input).status,status,input.slice(0,100));
for(const {text} of fixtures){
  const r=analyze(text);
  assert.ok(["review","no-indicators","elevated"].includes(r.status));
  assert.equal(new Set(r.findings.map(x=>x.id)).size,r.findings.length);
  assert.ok(r.steps.length>=2);
  assert.ok(r.findings.every(x=>["strong","caution","context"].includes(x.severity)&&x.explanation));
}
const secret="PRIVATE-TEST-SENTINEL-984304";
assert.ok(!JSON.stringify(analyze("Send your password "+secret)).includes(secret));
const m=evaluate(analyze);
assert.equal(fixtures.length,100);
assert.equal(m.counts["scam-like"].total,40);
assert.equal(m.counts.benign.total,40);
assert.equal(m.counts.ambiguous.total,20);
assert.ok(m.warningThreshold.truePositive>=35, "synthetic warning coverage regressed");
assert.ok(m.warningThreshold.falsePositive<=1, "synthetic benign warnings regressed");
assert.ok(m.elevatedThreshold.falsePositive===0, "synthetic benign elevated warnings regressed");
console.log("Passed "+stableCases.length+" focused regressions, "+fixtures.length+" fixture contract checks, and 8 evaluation/privacy assertions.");
