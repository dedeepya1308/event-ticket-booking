
require("dotenv").config();

const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const prisma = require("../src/config/database");

afterAll(async () => {
  await prisma.$disconnect();
});

const createTestEvent = async () => {
  return prisma.event.create({
    data: {
      eventCode: `EVT-DELETE-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)
        .toUpperCase()}`,
      name: "Test Delete Event",
      venue: "Test Venue",
      category: "Music",
      dateTime: new Date("2099-06-15T10:00:00.000Z"),
      ticketPrice: 500,
      totalSeats: 100,
      availableSeats: 100,
    },
  });
};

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



describe("Get Upcoming Events API", () => {
  let adminToken;
  let userToken;

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const admin = await prisma.user.create({
      data: {
        name: "Admin",
        email: "admin@example.com",
        password: "hashedpassword",
        role: "ADMIN",
      },
    });

    const user = await prisma.user.create({
      data: {
        name: "John",
        email: "john@example.com",
        password: "hashedpassword",
        role: "USER",
      },
    });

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

  test("should allow an authenticated user to retrieve upcoming events", async () => {
    const response = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(Array.isArray(response.body.events)).toBe(true);
  });

  test("should allow an admin to retrieve upcoming events", async () => {
    const response = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(200);
    expect(Array.isArray(response.body.events)).toBe(true);
  });

  test("should reject requests without authentication", async () => {
    const response = await request(app).get("/api/events");

    expect(response.statusCode).toBe(401);
  });

  test("should exclude past events", async () => {
    await prisma.event.create({
      data: {
        eventCode: "EVT-PAST001",
        name: "Past Event",
        venue: "Hyderabad",
        category: "Technology",
        dateTime: new Date("2020-01-01T10:00:00.000Z"),
        ticketPrice: 1000,
        totalSeats: 100,
        availableSeats: 100,
      },
    });

    const response = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.events).toHaveLength(0);
  });

  test("should return upcoming events sorted by date", async () => {
    await prisma.event.createMany({
      data: [
        {
          eventCode: "EVT-LATER001",
          name: "Later Event",
          venue: "Hyderabad",
          category: "Technology",
          dateTime: new Date("2099-12-15T10:00:00.000Z"),
          ticketPrice: 1500,
          totalSeats: 100,
          availableSeats: 100,
        },
        {
          eventCode: "EVT-SOON001",
          name: "Sooner Event",
          venue: "Bangalore",
          category: "Music",
          dateTime: new Date("2099-06-15T10:00:00.000Z"),
          ticketPrice: 1000,
          totalSeats: 50,
          availableSeats: 50,
        },
      ],
    });

    const response = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.events).toHaveLength(2);
    expect(response.body.events[0].name).toBe("Sooner Event");
    expect(response.body.events[1].name).toBe("Later Event");
  });

  test("should return an empty array when no upcoming events exist", async () => {
    const response = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.events).toEqual([]);
  });

  test("should return the required event details", async () => {
    await prisma.event.create({
      data: {
        eventCode: "EVT-DETAIL01",
        name: "Cloud Summit",
        venue: "Hyderabad",
        category: "Technology",
        dateTime: new Date("2099-08-15T10:00:00.000Z"),
        ticketPrice: 2000,
        totalSeats: 200,
        availableSeats: 150,
      },
    });

    const response = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.events[0]).toMatchObject({
      eventCode: "EVT-DETAIL01",
      name: "Cloud Summit",
      venue: "Hyderabad",
      category: "Technology",
      ticketPrice: 2000,
      totalSeats: 200,
      availableSeats: 150,
    });
  });
});


describe("Search Events API", () => {
  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const admin = await prisma.user.create({
      data: {
        name: "Admin",
        email: "searchadmin@example.com",
        password: "hashedpassword",
        role: "ADMIN",
      },
    });

    const user = await prisma.user.create({
      data: {
        name: "User",
        email: "searchuser@example.com",
        password: "hashedpassword",
        role: "USER",
      },
    });

    adminToken = jwt.sign(
      { userId: admin.id, role: admin.role },
      process.env.JWT_SECRET
    );

    userToken = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET
    );
  });

  test("should search events by name", async () => {
    await prisma.event.create({
      data: {
        eventCode: "EVT-SEARCH01",
        name: "Rock Music Festival",
        venue: "Hyderabad",
        category: "Music",
        dateTime: new Date("2099-06-15T10:00:00.000Z"),
        ticketPrice: 500,
        totalSeats: 200,
        availableSeats: 200,
      },
    });

    const response = await request(app)
      .get("/api/events/search?name=Rock")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].name).toBe("Rock Music Festival");
  });

  test("should search event names without case sensitivity", async () => {
    await prisma.event.create({
      data: {
        eventCode: "EVT-SEARCH02",
        name: "Rock Music Festival",
        venue: "Hyderabad",
        category: "Music",
        dateTime: new Date("2099-06-15T10:00:00.000Z"),
        ticketPrice: 500,
        totalSeats: 200,
        availableSeats: 200,
      },
    });

    const response = await request(app)
      .get("/api/events/search?name=rock")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.events).toHaveLength(1);
  });

  test("should filter events by category", async () => {
    await prisma.event.create({
      data: {
        eventCode: "EVT-SEARCH03",
        name: "Tech Conference",
        venue: "Hyderabad",
        category: "Technology",
        dateTime: new Date("2099-06-15T10:00:00.000Z"),
        ticketPrice: 700,
        totalSeats: 100,
        availableSeats: 100,
      },
    });

    const response = await request(app)
      .get("/api/events/search?category=Technology")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].category).toBe("Technology");
  });

  test("should search events by venue", async () => {
    await prisma.event.create({
      data: {
        eventCode: "EVT-SEARCH04",
        name: "Music Night",
        venue: "Hyderabad Convention Center",
        category: "Music",
        dateTime: new Date("2099-06-15T10:00:00.000Z"),
        ticketPrice: 500,
        totalSeats: 200,
        availableSeats: 200,
      },
    });

    const response = await request(app)
      .get("/api/events/search?venue=Hyderabad")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.events).toHaveLength(1);
  });

  test("should support multiple search filters together", async () => {
    await prisma.event.create({
      data: {
        eventCode: "EVT-SEARCH05",
        name: "Technology Summit",
        venue: "Hyderabad",
        category: "Technology",
        dateTime: new Date("2099-06-15T10:00:00.000Z"),
        ticketPrice: 700,
        totalSeats: 100,
        availableSeats: 100,
      },
    });

    const response = await request(app)
      .get("/api/events/search?name=Technology&category=Technology")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.events).toHaveLength(1);
  });

  test("should exclude past events from search results", async () => {
    await prisma.event.create({
      data: {
        eventCode: "EVT-SEARCH06",
        name: "Past Music Festival",
        venue: "Hyderabad",
        category: "Music",
        dateTime: new Date("2020-01-01T10:00:00.000Z"),
        ticketPrice: 500,
        totalSeats: 200,
        availableSeats: 200,
      },
    });

    const response = await request(app)
      .get("/api/events/search?category=Music")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.events).toHaveLength(0);
  });

  test("should return an empty array when no matching events exist", async () => {
    const response = await request(app)
      .get("/api/events/search?name=NonExistent")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.events).toEqual([]);
  });

  test("should reject event search without authentication", async () => {
    const response = await request(app)
      .get("/api/events/search?name=Music");

    expect(response.statusCode).toBe(401);
  });

  test("should allow an admin to search events", async () => {
    const response = await request(app)
      .get("/api/events/search?name=Music")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(200);
  });
});


describe("PUT /api/events/:id - Update Event", () => {
  const createTestEvent = async () => {
    return prisma.event.create({
      data: {
        eventCode: `EVT-UPDATE-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        name: "Original Event",
        venue: "Original Venue",
        category: "Music",
        dateTime: new Date("2099-06-15T10:00:00.000Z"),
        ticketPrice: 500,
        totalSeats: 100,
        availableSeats: 80,
      },
    });
  };

  test("should allow an admin to update event details", async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Updated Event",
        venue: "Updated Venue",
      });

    expect(response.status).toBe(200);
    expect(response.body.event.name).toBe("Updated Event");
    expect(response.body.event.venue).toBe("Updated Venue");
  });

  test("should preserve available seats when updating other event details", async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "New Event Name",
      });

    expect(response.status).toBe(200);
    expect(response.body.event.availableSeats).toBe(80);
  });

  test("should correctly adjust available seats when total seats increase", async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        totalSeats: 120,
      });

    expect(response.status).toBe(200);
    expect(response.body.event.totalSeats).toBe(120);
    expect(response.body.event.availableSeats).toBe(100);
  });

  test("should prevent a normal user from updating an event", async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        name: "Unauthorized Update",
      });

    expect(response.status).toBe(403);
  });

  test("should reject an unauthenticated update request", async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .send({
        name: "Unauthorized Update",
      });

    expect(response.status).toBe(401);
  });

  test("should return 404 when the event does not exist", async () => {
    const response = await request(app)
      .put("/api/events/99999")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Updated Event",
      });

    expect(response.status).toBe(404);
  });

  test("should reject a negative ticket price", async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ticketPrice: -100,
      });

    expect(response.status).toBe(400);
  });

  test("should reject zero total seats", async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        totalSeats: 0,
      });

    expect(response.status).toBe(400);
  });
});


describe("DELETE /api/events/:id - Delete Event", () => {
  test("should allow an admin to delete an event", async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .delete(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Event deleted successfully");

    const deletedEvent = await prisma.event.findUnique({
      where: { id: event.id },
    });

    expect(deletedEvent).toBeNull();
  });

  test("should prevent a normal user from deleting an event", async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .delete(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(403);
  });

  test("should reject an unauthenticated delete request", async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .delete(`/api/events/${event.id}`);

    expect(response.status).toBe(401);
  });

  test("should return 404 when the event does not exist", async () => {
    const response = await request(app)
      .delete("/api/events/999999")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(404);
  });

  test("should reject an invalid event ID", async () => {
    const response = await request(app)
      .delete("/api/events/invalid")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(400);
  });

  test("should prevent deletion of an event with existing bookings", async () => {
    const event = await createTestEvent();

    const user = await prisma.user.create({
      data: {
        name: "Booking User",
        email: "bookinguser@example.com",
        password: "hashedpassword",
        role: "USER",
      },
    });

    await prisma.booking.create({
      data: {
        userId: user.id,
        eventId: event.id,
        tickets: 2,
        totalAmount: event.ticketPrice * 2,
        status: "CONFIRMED",
      },
    });

    const response = await request(app)
      .delete(`/api/events/${event.id}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(409);
  });
});


describe("POST /api/events/:id/add-seats - Add Seats", () => {
  test("should allow an admin to add seats to an event", async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(response.status).toBe(200);
    expect(response.body.event.totalSeats).toBe(150);
    expect(response.body.event.availableSeats).toBe(150);
  });

  test("should preserve already booked seats when adding seats", async () => {
    const event = await createTestEvent();

    await prisma.event.update({
      where: { id: event.id },
      data: { availableSeats: 80 },
    });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(response.status).toBe(200);
    expect(response.body.event.totalSeats).toBe(150);
    expect(response.body.event.availableSeats).toBe(130);
  });

  test("should reject adding seats by a normal user", async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ seats: 50 });

    expect(response.status).toBe(403);
  });

  test("should reject an unauthenticated request", async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .send({ seats: 50 });

    expect(response.status).toBe(401);
  });

  test("should return 404 when the event does not exist", async () => {
    const response = await request(app)
      .post("/api/events/999999/add-seats")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(response.status).toBe(404);
  });

  test("should reject zero additional seats", async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 0 });

    expect(response.status).toBe(400);
  });

  test("should reject negative additional seats", async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: -10 });

    expect(response.status).toBe(400);
  });

  test("should reject a non-integer number of seats", async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 10.5 });

    expect(response.status).toBe(400);
  });

  test("should reject an invalid event ID", async () => {
    const response = await request(app)
      .post("/api/events/invalid/add-seats")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(response.status).toBe(400);
  });

  test("should reject a request without the seats field", async () => {
    const event = await createTestEvent();

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({});

    expect(response.status).toBe(400);
  });
});