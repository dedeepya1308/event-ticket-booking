
const prisma = require("../config/database");
const generateEventCode = require("../utils/generateEventCode");

const createEvent = async (eventData) => {
  const eventCode = generateEventCode();

  const event = await prisma.event.create({
    data: {
      eventCode,
      name: eventData.name,
      venue: eventData.venue,
      category: eventData.category,
      dateTime: new Date(eventData.dateTime),
      ticketPrice: eventData.ticketPrice,
      totalSeats: eventData.totalSeats,
      availableSeats: eventData.totalSeats,
    },
  });

  return event;
};


const getUpcomingEvents = async () => {
  const events = await prisma.event.findMany({
    where: {
      dateTime: {
        gt: new Date(),
      },
    },
    orderBy: {
      dateTime: "asc",
    },
    select: {
      id: true,
      eventCode: true,
      name: true,
      venue: true,
      category: true,
      dateTime: true,
      ticketPrice: true,
      totalSeats: true,
      availableSeats: true,
      createdAt: true,
    },
  });

  return events;
};


const searchEvents = async ({ name, category, venue }) => {
  const where = {
    dateTime: {
      gt: new Date(),
    },
  };

  if (name) {
    where.name = {
      contains: name,
    };
  }

  if (category) {
    where.category = category;
  }

  if (venue) {
    where.venue = {
      contains: venue,
    };
  }

  const events = await prisma.event.findMany({
    where,
    orderBy: {
      dateTime: "asc",
    },
    select: {
      id: true,
      eventCode: true,
      name: true,
      venue: true,
      category: true,
      dateTime: true,
      ticketPrice: true,
      totalSeats: true,
      availableSeats: true,
      createdAt: true,
    },
  });

  return events;
};

const updateEvent = async (eventId, updateData) => {
  return prisma.$transaction(async (tx) => {
    const existingEvent = await tx.event.findUnique({
      where: { id: eventId },
    });

    if (!existingEvent) {
      const error = new Error("Event not found");
      error.statusCode = 404;
      throw error;
    }

    const data = { ...updateData };

    if (updateData.dateTime) {
      data.dateTime = new Date(updateData.dateTime);
    }

    if (updateData.totalSeats !== undefined) {
      const bookedSeats =
        existingEvent.totalSeats - existingEvent.availableSeats;

      if (updateData.totalSeats < bookedSeats) {
        const error = new Error(
          "Total seats cannot be less than already booked seats"
        );
        error.statusCode = 400;
        throw error;
      }

      data.availableSeats = updateData.totalSeats - bookedSeats;
    }

    return tx.event.update({
      where: { id: eventId },
      data,
    });
  });
};

const deleteEvent = async (eventId) => {
  return prisma.$transaction(async (tx) => {
    const existingEvent = await tx.event.findUnique({
      where: { id: eventId },
    });

    if (!existingEvent) {
      const error = new Error("Event not found");
      error.statusCode = 404;
      throw error;
    }

    const bookingCount = await tx.booking.count({
      where: { eventId },
    });

    if (bookingCount > 0) {
      const error = new Error(
        "Cannot delete an event with existing bookings"
      );
      error.statusCode = 409;
      throw error;
    }

    await tx.event.delete({
      where: { id: eventId },
    });

    return true;
  });
};

const addSeats = async (eventId, additionalSeats) => {
  return prisma.$transaction(async (tx) => {
    const existingEvent = await tx.event.findUnique({
      where: { id: eventId },
    });

    if (!existingEvent) {
      const error = new Error("Event not found");
      error.statusCode = 404;
      throw error;
    }

    const updatedEvent = await tx.event.update({
      where: { id: eventId },
      data: {
        totalSeats: {
          increment: additionalSeats,
        },
        availableSeats: {
          increment: additionalSeats,
        },
      },
    });

    return updatedEvent;
  });
};

module.exports = { createEvent, getUpcomingEvents, searchEvents, updateEvent, deleteEvent, addSeats };
