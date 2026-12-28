
const prisma = require("../config/database");
const crypto = require("crypto");

const bookTickets = async (userId, eventId, tickets) => {
  return prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      const error = new Error("Event not found");
      error.statusCode = 404;
      throw error;
    }

    if (event.dateTime <= new Date()) {
      const error = new Error(
        "Cannot book tickets for a past event"
      );
      error.statusCode = 400;
      throw error;
    }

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

    const bookingReference = `BK-${crypto
  .randomBytes(4)
  .toString("hex")
  .toUpperCase()}`;

const booking = await tx.booking.create({
  data: {
    bookingReference,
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
  return prisma.booking.findMany({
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
};

const getAllBookings = async () => {
  return prisma.booking.findMany({
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      event: {
        select: {
          id: true,
          eventCode: true,
          name: true,
          venue: true,
          dateTime: true,
          ticketPrice: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};


const getAdminDashboardStats = async () => {
  const [
    totalEvents,
    totalBookings,
    confirmedBookingStats,
  ] = await Promise.all([
    prisma.event.count(),

    prisma.booking.count(),

    prisma.booking.aggregate({
      where: {
        status: "CONFIRMED",
      },
      _sum: {
        tickets: true,
        totalAmount: true,
      },
    }),
  ]);

  return {
    totalEvents,
    totalBookings,
    totalTicketsSold:
      confirmedBookingStats._sum.tickets || 0,
    totalRevenue:
      confirmedBookingStats._sum.totalAmount || 0,
  };
};

const cancelBooking = async (userId, bookingId) => {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: {
        id: bookingId,
      },
    });

    if (!booking) {
      const error = new Error("Booking not found");
      error.statusCode = 404;
      throw error;
    }

    if (booking.userId !== userId) {
      const error = new Error(
        "You are not authorized to cancel this booking"
      );
      error.statusCode = 403;
      throw error;
    }

    if (booking.status === "CANCELLED") {
      const error = new Error("Booking is already cancelled");
      error.statusCode = 409;
      throw error;
    }

    const event = await tx.event.findUnique({
      where: {
        id: booking.eventId,
      },
    });

    if (!event) {
      const error = new Error("Event not found");
      error.statusCode = 404;
      throw error;
    }

    if (event.dateTime <= new Date()) {
      const error = new Error(
        "Cannot cancel booking after the event has started"
      );
      error.statusCode = 400;
      throw error;
    }

    const updatedBooking = await tx.booking.update({
  where: {
    id: bookingId,
  },
  data: {
    status: "CANCELLED",
    cancelledAt: new Date(),
  },
});

    await tx.event.update({
      where: {
        id: booking.eventId,
      },
      data: {
        availableSeats: {
          increment: booking.tickets,
        },
      },
    });

    return updatedBooking;
  });
};

module.exports = {
  bookTickets,
  getUserBookings,getAllBookings,
  cancelBooking,
  getAdminDashboardStats,
};
