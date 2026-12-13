
require("dotenv").config();

const request = require("supertest");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const app = require("../src/app");
const prisma = require("../src/config/database");

describe("POST /api/events/:id/book - Ticket Booking", () => {
  let user;
  let userToken;
  let event;

  const validBooking = { tickets: 2 };

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const hashedPassword = await bcrypt.hash("password123", 10);

    user = await prisma.user.create({
      data: {
        name: "Booking User",
        email: "booking@example.com",
        password: hashedPassword,
        role: "USER",
      },
    });

    userToken = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    event = await prisma.event.create({
      data: {
        eventCode: `EVT-BOOK-${Date.now()}`,
        name: "Test Concert",
        venue: "Test Arena",
        category: "Music",
        dateTime: new Date("2099-06-15T10:00:00.000Z"),
        ticketPrice: 500,
        totalSeats: 100,
        availableSeats: 100,
      },
    });
  });

  afterAll(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  test("should successfully book tickets", async () => {
    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send(validBooking);

    expect(response.status).toBe(201);
    expect(response.body.booking).toBeDefined();
    expect(response.body.booking.tickets).toBe(2);
    expect(response.body.booking.status).toBe("CONFIRMED");
  });

  test("should calculate the total booking amount correctly", async () => {
    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(201);
    expect(response.body.booking.totalAmount).toBe(1000);
  });

  test("should reduce available seats after booking", async () => {
    await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 2 });

    const updatedEvent = await prisma.event.findUnique({
      where: { id: event.id },
    });

    expect(updatedEvent.availableSeats).toBe(98);
  });

  test("should reject booking without authentication", async () => {
    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .send(validBooking);

    expect(response.status).toBe(401);
  });

  test("should reject zero tickets", async () => {
    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 0 });

    expect(response.status).toBe(400);
  });

  test("should reject negative tickets", async () => {
    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: -2 });

    expect(response.status).toBe(400);
  });

  test("should reject decimal ticket quantities", async () => {
    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 2.5 });

    expect(response.status).toBe(400);
  });

  test("should reject booking when seats are insufficient", async () => {
    await prisma.event.update({
      where: { id: event.id },
      data: { availableSeats: 1 },
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(409);
  });

  test("should return 404 when the event does not exist", async () => {
    const response = await request(app)
      .post("/api/events/999999/book")
      .set("Authorization", `Bearer ${userToken}`)
      .send(validBooking);

    expect(response.status).toBe(404);
  });

  test("should reject booking for a past event", async () => {
    const pastEvent = await prisma.event.create({
      data: {
        eventCode: `EVT-PAST-${Date.now()}`,
        name: "Past Concert",
        venue: "Old Arena",
        category: "Music",
        dateTime: new Date("2020-01-01T10:00:00.000Z"),
        ticketPrice: 500,
        totalSeats: 100,
        availableSeats: 100,
      },
    });

    const response = await request(app)
      .post(`/api/events/${pastEvent.id}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send(validBooking);

    expect(response.status).toBe(400);
  });
});
