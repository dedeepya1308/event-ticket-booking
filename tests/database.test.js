
const prisma = require("../src/config/database");

describe("Database Connection", () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("should connect to the SQLite database", async () => {
    const result = await prisma.$queryRaw`SELECT 1 AS result`;

    expect(Number(result[0].result)).toBe(1);
  });
});
