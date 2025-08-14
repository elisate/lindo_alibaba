import jwt from "jsonwebtoken";

// Paste your token here
const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2ODdiNmQ5NzVkYmNjNjM1Zjk5OGE0MDkiLCJlbWFpbCI6ImR1c2hpbWl5aW1hbmFlbGlzYUBnbWFpbC5jb20iLCJpYXQiOjE3NTQ4MDk4OTMsImV4cCI6MTc1NTQxNDY5M30.aCUY76FP-Q9WwyQdYYR8o3THUBSsQqkaRUp0SpKeFEs";

const decoded = jwt.decode(token, { complete: true });

console.log("Decoded payload:", decoded.payload);

// Show expiry time in human-readable format
console.log("Expires At:", new Date(decoded.payload.exp * 1000).toString());

// Show issued time in human-readable format
console.log("Issued At:", new Date(decoded.payload.iat * 1000).toString());
