// node scripts/hash.mjs "password123"
import bcrypt from "bcryptjs";
const pwd = process.argv[2];
if (!pwd) {
  console.error("Usage: node scripts/hash.mjs <password>");
  process.exit(1);
}
const salt = await bcrypt.genSalt(10);
const hash = await bcrypt.hash(pwd, salt);
console.log("BCRYPT HASH:", hash);
