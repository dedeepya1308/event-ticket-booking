
const prisma = require("../config/database");

const bookTickets = async (userId, eventId, tickets) => {
  return prisma.$transaction(async (tx) => {
    // 1. Check whether the event exists
    const event = await tx.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      const error = new Error("Event not found");
      error.statusCode = 404;
      throw error;
    }

    // 2. Prevent booking past events
    if (event.dateTime <= new Date()) {
      const error = new Error("Cannot book tickets for a past event");
      error.statusCode = 400;
      throw error;
    }

    // 3. Decrease available seats only if enough seats exist
    const seatUpdate = await tx.event.updateMany({
      where: {
        id: eventId,
        availableSeats: {
          gte: tickets,
        },
      },
      data: {
        availableSeats: {
          decrement: tickets,
        },
      },
    });

    if (seatUpdate.count === 0) {
      const error = new Error("Not enough seats available");
      error.statusCode = 409;
      throw error;
    }

    // 4. Create the booking
    const booking = await tx.booking.create({
      data: {
        userId,
        eventId,
        tickets,
        totalAmount: event.ticketPrice * tickets,
        status: "CONFIRMED",
      },
    });

    return booking;
  });
};

const getUserBookings = async (userId) => {
  const bookings = await prisma.booking.findMany({
    where: {
      userId,
    },
    include: {
      event: {
        select: {
          id: true,
          eventCode: true,
          name: true,
          venue: true,
          category: true,
          dateTime: true,
          ticketPrice: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return bookings;
};

module.exports = {
  bookTickets,
  getUserBookings,
};
