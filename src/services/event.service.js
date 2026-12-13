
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



module.exports = { createEvent, getUpcomingEvents, searchEvents };
