
const crypto = require("crypto");

const generateEventCode = () => {
  const randomCode = crypto.randomBytes(4).toString("hex").toUpperCase();

  return `EVT-${randomCode}`;
};

module.exports = generateEventCode;
