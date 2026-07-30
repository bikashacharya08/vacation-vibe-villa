import "dotenv/config";
import bcrypt from "bcryptjs";
import { withDb } from "../lib/prisma";

async function main() {
  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD || "admin123";

  await withDb(async (prisma) => {
    const hashed = bcrypt.hashSync(password, 12);
    const existing = await prisma.admin.findUnique({ where: { username } });
    if (existing) {
      await prisma.admin.update({
        where: { username },
        data: { password: hashed },
      });
      console.log("Admin user password updated:", username);
    } else {
      await prisma.admin.create({
        data: {
          username,
          password: hashed,
        },
      });
      console.log("Admin user created:", username);
    }
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
