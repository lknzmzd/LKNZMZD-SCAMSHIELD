"use strict";

// Rule matches are signals, not proof. Only static descriptions leave the engine.
const RULES = [
  ["pressure","pressure","caution","Time pressure", "Pressure can discourage independent checks.", /\b(urgent(?:ly)?|immediately|act now|within (?:24|48|\d{1,2}) hours?|last chance|final warning|before midnight|today only)\b/],
  ["account","account","caution","Account restriction claim","An unexpected restriction notice deserves verification.", /\b(account|card|access|service)\b.{0,45}\b(suspended|blocked|locked|closed|terminated|disabled|restricted)\b/],
  ["credentials","credentials","strong","Sensitive information requested","Unexpected requests for account secrets or identity details are especially concerning.", /\b(?:send|share|enter|provide|confirm|verify|reply with|tell (?:me|us)|give (?:me|us)|read (?:me|us))\b[^.!?;]{0,55}\b(?:password|passcode|otp|verification code|one.time code|security code|pin|seed phrase|recovery phrase|card details|card number|bank details|social security number)\b/,true],
  ["login-link","credentials","caution","Sign-in or verification requested","Use the service's independently known app or website rather than an unexpected link.", /\b(?:verify|validate|reactivate|update|unlock|confirm) (?:your )?(?:account|identity|payment details|billing details)\b|\b(?:sign in|log in|login) (?:here|below|using|via)\b/,true],
  ["payment","payment","caution","Payment method or advance-fee language","Unusual or irreversible payment requests merit closer inspection.", /\b(gift cards?|wire transfer|bitcoin|crypto(?:currency)?|advance fee|upfront fee)\b/],
  ["payment-demand","payment","strong","Directed payment demand","A request to transfer money through an unusual method needs independent confirmation.", /\b(?:pay|payment) (?:in|via|by|with|using) (?:gift cards?|bitcoin|crypto(?:currency)?|wire transfer)\b|\b(?:send|transfer|deposit)\b[^.!?;]{0,35}\b(?:bitcoin|crypto(?:currency)?)\b|\b(?:send|share|provide)\b[^.!?;]{0,35}\b(?:gift card (?:code|number|pin)s?)\b/,true],
  ["returns","investment","strong","Exceptional investment-return claim","Guaranteed investment profits are a major warning sign, not evidence of an opportunity.", /\b(guaranteed returns?|risk.free investment|double your money|guaranteed profit|guaranteed daily income|no.risk trading)\b/],
  ["remote","remote","caution","Remote access language","Remote access may expose device contents or accounts.", /\b(anydesk|teamviewer|remote access|screen sharing)\b/],
  ["remote-request","remote","caution","Remote control requested","Do not grant device access to an unexpected contact.", /\b(?:install|download|enable|allow|grant|start)\b[^.!?;]{0,30}\b(?:anydesk|teamviewer|remote access|screen sharing)\b/,true],
  ["prize","prize","caution","Prize or refund claim","Verify unexpected awards or refunds before responding.", /\b(you (?:have |have just )?won|claim your prize|unclaimed refund|lottery winner|eligible for a refund)\b/],
  ["delivery-fee","delivery","strong","Delivery-related payment request","Check shipment and fees through a carrier channel you already trust.", /\b(?:parcel|package|delivery|shipment)\b[^.!?;]{0,70}\b(?:redelivery fee|customs fee|small fee|pay|payment required)\b|\b(?:pay|payment required)\b[^.!?;]{0,60}\b(?:release|redeliver|deliver) (?:your |the )?(?:parcel|package|shipment)\b|\b(?:redelivery|customs|delivery) fee\b[^.!?;]{0,60}\b(?:parcel|package|shipment)\b/],
  ["off-platform","marketplace","caution","Request to move outside a marketplace","Leaving official checkout or messaging can remove platform protections.", /\b(?:outside (?:the )?platform|off.platform|avoid (?:the )?platform|pay (?:me )?directly|move (?:this|our chat) to (?:whatsapp|telegram))\b/],
  ["job-fee","employment","strong","Job-related advance payment","Verify an employer independently before paying for application, training or equipment.", /\b(?:job|employment|position|recruitment|hiring|training|equipment)\b[^.!?;]{0,65}\b(?:registration fee|processing fee|deposit required|pay upfront|upfront payment|advance payment)\b/],
  ["bank-change","invoice","strong","Payment destination change","Confirm new bank details with a previously known contact before transferring funds.", /\b(?:new|changed|updated|different|replacement) (?:bank (?:account|details)|iban|payment details|account number)\b/],
  ["secrecy","pressure","caution","Secrecy or isolation requested","A request not to consult others can undermine your ability to verify.", /\b(?:do not|don't|must not) (?:tell|contact|inform|discuss with) (?:anyone|your bank|your boss|your family|the police)\b|\bkeep (?:this|it) (?:a secret|confidential between us)\b/],
  ["family","impersonation","caution","New-number or family impersonation pattern","Call the person on their previously known number before responding.", /\b(?:hi|hey|hello) (?:mum|mom|dad)\b.{0,65}\b(?:new number|new phone|lost my phone|broken phone)\b|\b(?:this is my new number|save my new number)\b/],
  ["safe-account","payment","strong","Request to move money for supposed protection","Confirm any claimed security incident with your bank via an independently known number.", /\b(?:move|send|transfer|deposit)\b[^.!?;]{0,65}\b(?:safe|secure|protected) account\b/],
  ["attachment","attachment","caution","Attachment or special document action","Do not enable active content or open unexpected attachments without checking the sender.", /\b(?:enable (?:macros|content|editing)|open the (?:attached|attachment)|download the attachment)\b/,true],
  ["overpayment","payment","strong","Overpayment and refund language","Do not send back an unexpected surplus until the original payment is independently confirmed.", /\b(?:overpaid|overpayment|extra (?:money|payment)|paid too much)\b.{0,90}\b(?:refund|send back|return|transfer back)\b/],
  ["link","link","context","Link present; destination not verified","A link alone is not evidence of fraud.", /(?:https?:\/\/|www\.)[^\s]+/],
  ["obfuscation","url","caution","Possibly obscured link","The displayed destination may be difficult to inspect.", /\bhxxps?:\/\/|\[\.\]|\b(?:bit\.ly|tinyurl\.com|t\.co)\/|xn--/],
  ["unsafe-scheme","url","strong","Potentially active or unsafe link scheme","Do not execute or open an unexpected non-web link.", /\b(?:javascript|data|vbscript):\s*[^\s]+/]
];

function normalizeText(input) {
  return input.normalize("NFKC").replace(/[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g,"").replace(/[’‘]/g,"'").replace(/\s+/gu," ").toLowerCase();
}

// Suppress only a narrow, directly negated request. Other signals still count.
function matchesRule(text, pattern, checkNegation) {
  if (!checkNegation) return pattern.test(text);
  const re = new RegExp(pattern.source, "g");
  for (const match of text.matchAll(re)) {
    const prefix = text.slice(Math.max(0,match.index-45),match.index);
    if (!/\b(?:never|do not|don't|must not|should not|will not|won't|not to)\s+(?:ever\s+|directly\s+|please\s+)?$/.test(prefix)) return true;
  }
  return false;
}

function analyze(input) {
  const insufficient = reason => ({status:"insufficient",findings:[],steps:[reason],categories:[]});
  if (typeof input !== "string" || !input.trim()) return insufficient("Enter some text to review.");
  if (input.length > 20000) return insufficient("Input exceeds 20,000 characters; review a smaller excerpt.");
  const text = normalizeText(input).trim();
  if (!text) return insufficient("Enter some readable text to review.");
  const findings = [];
  const add = (id,category,severity,label,explanation) => {
    if (!findings.some(f=>f.id===id)) findings.push({id,category,severity,label,explanation});
  };
  for (const [id,category,severity,label,explanation,pattern,negation] of RULES) {
    if (matchesRule(text,pattern,negation)) add(id,category,severity,label,explanation);
  }

  // URL parsing is syntactic only. No DNS, network, navigation or link preview.
  for (const match of text.matchAll(/(?:https?:\/\/|www\.)[^\s<>"']+/g)) {
    const raw = match[0].replace(/[),.;!?]+$/,"");
    let url;
    try { url = new URL(raw.startsWith("www.") ? "https://"+raw : raw); }
    catch {
      add("malformed-url","url","caution","Malformed web address","The link could not be parsed; verify it independently.");
      continue;
    }
    if (url.username || url.password) add("userinfo","url","strong","Possible misleading URL user information","The text before the @ sign is not the destination hostname.");
    if (/^(?:\d{1,3}\.){3}\d{1,3}$/.test(url.hostname) || url.hostname.startsWith("[")) add("ip-host","url","caution","Numeric address instead of domain","Numeric addresses can be legitimate, but the organization is not apparent.");
    if (url.protocol === "http:") add("http","url","context","Unencrypted HTTP link","HTTP does not protect data in transit; do not submit sensitive information.");
    if (url.hostname.split(".").some(part=>part.startsWith("xn--"))) add("idn","url","caution","Internationalized domain name","Internationalized names can be legitimate; verify the exact destination.");
  }

  const evidenceGroups = new Set(findings.filter(f=>f.severity !== "context").map(f=>f.category));
  const strong = findings.some(f=>f.severity === "strong");
  const status = strong || evidenceGroups.size >= 3 ? "elevated" : findings.length ? "review" : "no-indicators";
  const categories = [...new Set(findings.map(f=>f.category))];
  const steps = ["Pause before responding, following an unexpected link or opening an attachment.","Verify the claimed sender with an official app, website or phone number obtained independently."];
  if (categories.some(x=>["credentials","remote","attachment"].includes(x))) steps.push("Do not disclose passwords or codes, enable active content or grant remote access.");
  if (categories.some(x=>["payment","investment","prize","delivery","marketplace","employment","invoice"].includes(x))) steps.push("Do not send money or change payment details until the request is independently verified.");
  if (categories.includes("impersonation")) steps.push("Call the person using a number you already know, not the new contact details.");
  steps.push("If you already disclosed credentials or paid, promptly contact the affected provider or bank using a trusted channel.");
  return {status,findings,categories,steps};
}
if (typeof module !== "undefined" && module.exports) module.exports={analyze,normalizeText};
