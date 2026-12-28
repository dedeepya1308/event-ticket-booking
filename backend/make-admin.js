
require("dotenv").config();

const prisma = require("./src/config/database");

const makeAdmin = async () => {
  try {
    const user = await prisma.user.update({
      where: {
        email: "testuser@gmail.com",
      },
      data: {
        role: "ADMIN",
      },
    });

    console.log("User promoted to ADMIN:", user.email);
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await prisma.$disconnect();
  }
};

makeAdmin();
