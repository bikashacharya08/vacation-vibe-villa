import "dotenv/config";
import bcrypt from "bcryptjs";
import { withDb } from "../lib/prisma";

async function main() {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  if (!username || !password) {
    throw new Error("ADMIN_USERNAME and ADMIN_PASSWORD are required");
  }

  await withDb(async (prisma) => {
    const hashed = bcrypt.hashSync(password, 12);
    const existing = await prisma.admin.findUnique({ where: { username } });
    if (existing) {
      await prisma.admin.update({
        where: { username },
        data: { password: hashed },
      });
      console.log("Admin user password updated");
    } else {
      await prisma.admin.create({
        data: {
          username,
          password: hashed,
        },
      });
      console.log("Admin user created");
    }

    const property = await prisma.property.findFirst({ orderBy: { id: "asc" } });
    if (!property) {
      await prisma.property.create({
        data: {
          name: "Vacation Vibe Villa",
          nightlyRate: 12000,
          cleaningFee: 0,
          currency: "NPR",
          maxGuests: 4,
          minStay: 1,
          paymentInstructions:
            "Please transfer the total amount within 24 hours and reply with the payment screenshot. Your dates are held once booked.",
        },
      });
      console.log("Default property settings created (NPR 12,000/night)");
    } else {
      console.log("Property settings already exist (id:", property.id + ")");
    }
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
