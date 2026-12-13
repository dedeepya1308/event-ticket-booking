
require("dotenv").config();

const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const prisma = require("../src/config/database");

describe("GET /api/bookings/me - My Bookings", () => {
  let user;
  let otherUser;
  let userToken;
  let event;

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    user = await prisma.user.create({
      data: {
        name: "Booking User",
        email: "booking-history@example.com",
        password: "hashedpassword",
        role: "USER",
      },
    });

    otherUser = await prisma.user.create({
      data: {
        name: "Other User",
        email: "other-history@example.com",
        password: "hashedpassword",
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
        eventCode: `EVT-HISTORY-${Date.now()}`,
        name: "History Test Concert",
        venue: "Test Arena",
        category: "Music",
        dateTime: new Date("2099-06-15T10:00:00.000Z"),
        ticketPrice: 500,
        totalSeats: 100,
        availableSeats: 90,
      },
    });
  });

  afterAll(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();
    await prisma.$disconnect();
  });

  test("should retrieve the authenticated user's bookings", async () => {
    await prisma.booking.create({
      data: {
        userId: user.id,
        eventId: event.id,
        tickets: 2,
        totalAmount: 1000,
        status: "CONFIRMED",
      },
    });

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings).toHaveLength(1);
    expect(response.body.bookings[0].tickets).toBe(2);
  });

  test("should include event details in booking history", async () => {
    await prisma.booking.create({
      data: {
        userId: user.id,
        eventId: event.id,
        tickets: 2,
        totalAmount: 1000,
        status: "CONFIRMED",
      },
    });

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings[0].event.name).toBe(
      "History Test Concert"
    );
    expect(response.body.bookings[0].event.venue).toBe("Test Arena");
  });

  test("should not return bookings belonging to another user", async () => {
    await prisma.booking.create({
      data: {
        userId: otherUser.id,
        eventId: event.id,
        tickets: 3,
        totalAmount: 1500,
        status: "CONFIRMED",
      },
    });

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings).toHaveLength(0);
  });

  test("should return an empty array when the user has no bookings", async () => {
    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings).toEqual([]);
  });

  test("should reject requests without authentication", async () => {
    const response = await request(app)
      .get("/api/bookings/me");

    expect(response.status).toBe(401);
  });
});
