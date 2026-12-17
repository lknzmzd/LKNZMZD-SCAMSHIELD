const assert = require("node:assert/strict");
const {analyze}=require("../analyzer.js");
const cases=[["","insufficient"],["   ","insufficient"],[null,"insufficient"],["Lunch at noon?","no-indicators"],["https://example.org","review"],["Urgent! Account locked. Enter your password now.","elevated"],["Guaranteed returns","elevated"],["https://example.org@other.example","elevated"],["Call me immediately","review"],["Buy a gift card for my sister","review"],["hxxps://example[.]org","review"],["<script>alert(1)</script>","no-indicators"],["SEND your verification code","elevated"],["send your pass​word","elevated"],["please install AnyDesk","review"],["You won! urgent wire transfer","elevated"]];
for(const [s,e] of cases) assert.equal(analyze(s===null?"x".repeat(20001):s).status,e);
assert.equal(analyze(null).status,"insufficient");
assert.ok(analyze("send your password").findings.some(x=>x.id==="credentials"));
console.log("Passed "+(cases.length+2)+" checks");
