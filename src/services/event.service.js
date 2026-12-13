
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

module.exports = { createEvent };
