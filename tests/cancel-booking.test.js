
require("dotenv").config();

const request = require("supertest");
const jwt = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");
const { PrismaBetterSqlite3 } = require("@prisma/adapter-better-sqlite3");
const app = require("../src/app");

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

describe("POST /api/bookings/:id/cancel - Cancel Booking", () => {
  let user;
  let otherUser;
  let token;
  let otherToken;
  let event;
  let booking;

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    user = await prisma.user.create({
      data: {
        name: "Booking User",
        email: "booking@example.com",
        password: "hashedpassword",
        role: "USER",
      },
    });

    otherUser = await prisma.user.create({
      data: {
        name: "Other User",
        email: "other@example.com",
        password: "hashedpassword",
        role: "USER",
      },
    });

    token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET
    );

    otherToken = jwt.sign(
      { userId: otherUser.id, role: otherUser.role },
      process.env.JWT_SECRET
    );

    event = await prisma.event.create({
      data: {
        eventCode: `EVT-CANCEL-${Date.now()}`,
        name: "Cancellation Test Event",
        venue: "Test Venue",
        category: "Music",
        dateTime: new Date("2099-06-15T10:00:00.000Z"),
        ticketPrice: 500,
        totalSeats: 100,
        availableSeats: 98,
      },
    });

    booking = await prisma.booking.create({
      data: {
        userId: user.id,
        eventId: event.id,
        tickets: 2,
        totalAmount: 1000,
        status: "CONFIRMED",
      },
    });
  });

  afterAll(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  test("should successfully cancel the user's booking", async () => {
    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.booking.status).toBe("CANCELLED");
  });

  test("should restore available seats after cancellation", async () => {
    await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${token}`);

    const updatedEvent = await prisma.event.findUnique({
      where: { id: event.id },
    });

    expect(updatedEvent.availableSeats).toBe(100);
  });

  test("should reject cancellation by another user", async () => {
    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${otherToken}`);

    expect(response.status).toBe(403);
  });

  test("should reject cancellation without authentication", async () => {
    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`);

    expect(response.status).toBe(401);
  });

  test("should return 404 for a nonexistent booking", async () => {
    const response = await request(app)
      .post("/api/bookings/99999/cancel")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
  });

  test("should reject cancellation of an already cancelled booking", async () => {
    await prisma.booking.update({
      where: { id: booking.id },
      data: { status: "CANCELLED" },
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(409);
  });
});
