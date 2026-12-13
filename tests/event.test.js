
require("dotenv").config();

const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const prisma = require("../src/config/database");

describe("Event Creation API", () => {
  let adminToken;
  let userToken;

  const validEvent = {
    name: "Tech Conference 2027",
    venue: "Hyderabad Convention Centre",
    category: "Technology",
    dateTime: "2099-03-15T10:00:00.000Z",
    ticketPrice: 1500,
    totalSeats: 200,
  };

  beforeEach(async () => {
    // Clean the database before every test
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    // Create an admin account
    const admin = await prisma.user.create({
      data: {
        name: "Admin",
        email: "admin@example.com",
        password: "hashedpassword",
        role: "ADMIN",
      },
    });

    // Create a normal user account
    const user = await prisma.user.create({
      data: {
        name: "John",
        email: "john@example.com",
        password: "hashedpassword",
        role: "USER",
      },
    });

    // Generate JWT tokens
    adminToken = jwt.sign(
      { userId: admin.id, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    userToken = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("should allow an admin to create an event", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(validEvent);

    expect(response.statusCode).toBe(201);
    expect(response.body.event.name).toBe(validEvent.name);
    expect(response.body.event.venue).toBe(validEvent.venue);
  });

  test("should initialize available seats equal to total seats", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(validEvent);

    expect(response.statusCode).toBe(201);
    expect(response.body.event.availableSeats).toBe(200);
    expect(response.body.event.totalSeats).toBe(200);
  });

  test("should generate a unique event code", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(validEvent);

    expect(response.statusCode).toBe(201);
    expect(response.body.event.eventCode).toBeDefined();
    expect(response.body.event.eventCode.length).toBeGreaterThan(0);
  });

  test("should reject event creation by a normal user", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${userToken}`)
      .send(validEvent);

    expect(response.statusCode).toBe(403);
  });

  test("should reject event creation without authentication", async () => {
    const response = await request(app)
      .post("/api/events")
      .send(validEvent);

    expect(response.statusCode).toBe(401);
  });

  test("should reject event creation without a name", async () => {
    const { name, ...eventData } = validEvent;

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(eventData);

    expect(response.statusCode).toBe(400);
  });

  test("should reject event creation without a venue", async () => {
    const { venue, ...eventData } = validEvent;

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(eventData);

    expect(response.statusCode).toBe(400);
  });

  test("should reject an invalid event date", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ...validEvent,
        dateTime: "invalid-date",
      });

    expect(response.statusCode).toBe(400);
  });

  test("should reject a negative ticket price", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ...validEvent,
        ticketPrice: -100,
      });

    expect(response.statusCode).toBe(400);
  });

  test("should reject zero total seats", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ...validEvent,
        totalSeats: 0,
      });

    expect(response.statusCode).toBe(400);
  });
});
