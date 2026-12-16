import "dotenv/config";
import bcrypt from "bcryptjs";
import { withDb } from "../lib/prisma";

async function main() {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) {
    throw new Error("ADMIN_USERNAME and ADMIN_PASSWORD are required");
  }
  const hashed = bcrypt.hashSync(password, 12);

  await withDb(async (prisma) => {
    await prisma.admin.upsert({
      where: { username },
      update: { password: hashed },
      create: { username, password: hashed },
    });
    console.log("Admin user password updated");
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
