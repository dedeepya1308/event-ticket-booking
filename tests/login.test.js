
const request = require("supertest");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const prisma = require("../src/config/database");

describe("User Login API", () => {
  let hashedPassword;

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.user.deleteMany();

    hashedPassword = await bcrypt.hash("Password123", 10);

    await prisma.user.create({
      data: {
        name: "John",
        email: "john@example.com",
        password: hashedPassword,
        role: "USER",
      },
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("should login successfully with valid credentials", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "john@example.com",
        password: "Password123",
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe("Login successful");
    expect(response.body.token).toBeDefined();
  });

  test("should return a valid JWT token after successful login", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "john@example.com",
        password: "Password123",
      });

    expect(response.statusCode).toBe(200);

    const decoded = jwt.verify(
      response.body.token,
      process.env.JWT_SECRET
    );

    expect(decoded.userId).toBeDefined();
    expect(decoded.role).toBe("USER");
    expect(decoded.exp).toBeDefined();
  });

  test("should reject login with an incorrect password", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "john@example.com",
        password: "WrongPassword123",
      });

    expect(response.statusCode).toBe(401);
  });

  test("should reject login with an unregistered email", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "unknown@example.com",
        password: "Password123",
      });

    expect(response.statusCode).toBe(401);
  });

  test("should reject login without an email", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        password: "Password123",
      });

    expect(response.statusCode).toBe(400);
  });

  test("should reject login without a password", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "john@example.com",
      });

    expect(response.statusCode).toBe(400);
  });

  test("should reject login with an invalid email format", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "invalid-email",
        password: "Password123",
      });

    expect(response.statusCode).toBe(400);
  });

  test("should not expose the password or password hash in the response", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "john@example.com",
        password: "Password123",
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.password).toBeUndefined();
    expect(response.body.user?.password).toBeUndefined();
  });

  test("should not return a token for invalid credentials", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: "john@example.com",
        password: "WrongPassword123",
      });

    expect(response.statusCode).toBe(401);
    expect(response.body.token).toBeUndefined();
  });
});
