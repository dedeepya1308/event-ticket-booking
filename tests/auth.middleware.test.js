require("dotenv").config();

const jwt = require("jsonwebtoken");
const authMiddleware = require("../src/middleware/auth.middleware");

describe("JWT Authentication Middleware", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = { headers: {} };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    next = jest.fn();
  });

  test("should reject a request without an Authorization header", () => {
    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("should reject an Authorization header without the Bearer scheme", () => {
    req.headers.authorization = "Basic some-token";

    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("should reject a malformed Bearer header", () => {
    req.headers.authorization = "Bearer";

    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("should reject an invalid JWT token", () => {
    req.headers.authorization = "Bearer invalid-token";

    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("should reject an expired JWT token", () => {
    const token = jwt.sign(
      { userId: 1, role: "USER" },
      process.env.JWT_SECRET,
      { expiresIn: "-1s" }
    );

    req.headers.authorization = `Bearer ${token}`;

    authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("should allow a request with a valid JWT token", () => {
    const payload = { userId: 1, role: "USER" };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    req.headers.authorization = `Bearer ${token}`;

    authMiddleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(req.user.userId).toBe(payload.userId);
    expect(req.user.role).toBe(payload.role);
  });
});