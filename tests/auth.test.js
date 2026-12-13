
const request = require("supertest");
const bcrypt = require("bcryptjs");
const app = require("../src/app");
const prisma = require("../src/config/database");

describe("User Registration API", () => {
  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("should register a user with valid details", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "John",
        email: "john@example.com",
        password: "Password123",
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.user.name).toBe("John");
    expect(response.body.user.email).toBe("john@example.com");
    expect(response.body.user.role).toBe("USER");
    expect(response.body.user.password).toBeUndefined();
  });

  test("should hash the user's password before storing it", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({
        name: "John",
        email: "john@example.com",
        password: "Password123",
      });

    const user = await prisma.user.findUnique({
      where: { email: "john@example.com" },
    });

    expect(user.password).not.toBe("Password123");
    expect(
      await bcrypt.compare("Password123", user.password)
    ).toBe(true);
  });

  test("should reject duplicate email registration", async () => {
    const userData = {
      name: "John",
      email: "john@example.com",
      password: "Password123",
    };

    await request(app).post("/api/auth/register").send(userData);

    const response = await request(app)
      .post("/api/auth/register")
      .send(userData);

    expect(response.statusCode).toBe(409);
  });

  test("should reject registration without a name", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        email: "john@example.com",
        password: "Password123",
      });

    expect(response.statusCode).toBe(400);
  });

  test("should reject an invalid email address", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "John",
        email: "invalid-email",
        password: "Password123",
      });

    expect(response.statusCode).toBe(400);
  });

  test("should reject a password shorter than 8 characters", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "John",
        email: "john@example.com",
        password: "short",
      });

    expect(response.statusCode).toBe(400);
  });

test("should return 409 when database detects a duplicate email during creation", async () => {
  const prisma = require("../src/config/database");

  const createSpy = jest
    .spyOn(prisma.user, "create")
    .mockRejectedValue({
      code: "P2002",
    });

  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Test User",
      email: "race@example.com",
      password: "password123",
    });

  expect(response.status).toBe(409);
  expect(response.body.message).toBe(
    "Email is already registered"
  );

  createSpy.mockRestore();
});

});

