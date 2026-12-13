
const adminMiddleware = require("../src/middleware/admin.middleware");

describe("Admin Authorization Middleware", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = {
      user: undefined,
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    next = jest.fn();
  });

  test("should reject a request without an authenticated user", () => {
    adminMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Authentication required",
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("should reject a normal USER", () => {
    req.user = {
      userId: 1,
      role: "USER",
    };

    adminMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({
      message: "Admin access required",
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("should allow an ADMIN", () => {
    req.user = {
      userId: 2,
      role: "ADMIN",
    };

    adminMiddleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  test("should reject a user with an unknown role", () => {
    req.user = {
      userId: 3,
      role: "MANAGER",
    };

    adminMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
});
