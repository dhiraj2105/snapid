import snapid, { SnapId, seededId } from "../dist/index.js";

console.log("Default ID (128-bit):", snapid());
console.log("Named compatibility API:", SnapId());
console.log("Base62 ID:", snapid({ alphabet: "base62" }));
console.log("Hex ID:", snapid({ alphabet: "hex" }));
console.log("Sortable ID:", snapid({ time: true }));
console.log("Short public slug (not secret):", snapid({ size: 8 }));
console.log("Seeded ID (tests only, not secure):", seededId("example-user", { size: 12 }));
