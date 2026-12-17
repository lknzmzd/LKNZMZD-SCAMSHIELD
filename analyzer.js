"use strict";
function analyze(input) {
  if(typeof input!=="string" || !input.trim()) return {status:"insufficient",findings:[],steps:["Enter some text to review."]};
  if(input.length>20000) return {status:"insufficient",findings:[],steps:["Input exceeds 20,000 characters; review a smaller excerpt."]};
  const s=input.normalize("NFKC").replace(/[\u200B-\u200D\uFEFF]/g,"").toLowerCase();
  const rules=[
    ["pressure","Urgency or pressure",/\b(urgent|immediately|act now|within 24 hours|last chance|final warning)\b/],
    ["account","Account threat",/\b(account|card|access)\b.{0,45}\b(suspended|blocked|locked|closed|terminated)\b/],
    ["credentials","Possible request for credentials",/\b(send|share|enter|provide|confirm|verify)\b.{0,55}\b(password|passcode|otp|verification code|pin|security code|seed phrase|card details)\b/],
    ["payment","Unusual payment language",/\b(gift cards?|wire transfer|bitcoin|crypto(?:currency)?|advance fee|upfront fee)\b/],
    ["returns","Unrealistic return language",/\b(guaranteed returns?|risk.free investment|double your money|guaranteed profit)\b/],
    ["remote","Remote access language",/\b(anydesk|teamviewer|remote access|screen sharing)\b/],
    ["prize","Prize or refund claim",/\b(you (?:have |have just )?won|claim your prize|unclaimed refund|lottery winner)\b/],
    ["link","Link present; destination not verified",/(?:https?:\/\/|www\.)[^\s]+/],
    ["obfuscation","Possible encoded or obscured link",/\bhxxps?:\/\/|\[\.\]|\b(?:bit\.ly|tinyurl\.com|t\.co)\/|xn--/],
    ["userinfo","Possible misleading URL user information",/https?:\/\/[^\s/]+@[^\s/]+/],
  ];
  const findings=rules.filter(r=>r[2].test(s)).map(r=>({id:r[0],label:r[1]}));
  const strong=findings.some(f=>["credentials","returns","userinfo"].includes(f.id));
  const substantive=findings.filter(f=>f.id!=="link");
  const status=strong||substantive.length>=3?"elevated":findings.length?"review":"no-indicators";
  const steps=["Do not open links or attachments from an unexpected message.","Contact the claimed sender using a trusted website, app, or number you find independently."];
  if(findings.some(f=>["credentials","remote"].includes(f.id))) steps.push("Do not disclose passwords or codes or grant remote access.");
  if(findings.some(f=>["payment","returns","prize"].includes(f.id))) steps.push("Do not send money until the request is independently verified.");
  steps.push("If you already disclosed credentials or paid, contact the affected provider or bank promptly.");
  return {status,findings,steps};
}
if(typeof module!=="undefined" && module.exports) module.exports={analyze};
