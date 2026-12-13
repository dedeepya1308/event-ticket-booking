
jest.mock("../src/services/auth.service", () => ({
  registerUser: jest.fn(),
  loginUser: jest.fn(),
}));

const authController = require("../src/controllers/auth.controller");
const authService = require("../src/services/auth.service");

describe("Authentication Controller - Error Handling", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    jest.clearAllMocks();

    req = {
      body: {},
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    next = jest.fn();
  });

  test("should forward unexpected registration errors", async () => {
    const error = new Error("Database connection failed");

    authService.registerUser.mockRejectedValue(error);

    req.body = {
      name: "Test User",
      email: "test@example.com",
      password: "password123",
    };

    await authController.register(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(res.status).not.toHaveBeenCalled();
  });

  test("should forward unexpected login errors", async () => {
    const error = new Error("Database connection failed");

    authService.loginUser.mockRejectedValue(error);

    req.body = {
      email: "test@example.com",
      password: "password123",
    };

    await authController.login(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(res.status).not.toHaveBeenCalled();
  });
});
