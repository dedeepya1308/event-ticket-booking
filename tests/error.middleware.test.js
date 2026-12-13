
const errorMiddleware = require("../src/middleware/error.middleware");

describe("Global Error Handling Middleware", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = {};
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
  });

  test("should return the error status code and message", () => {
    const error = new Error("Resource not found");
    error.statusCode = 404;

    errorMiddleware(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      message: "Resource not found",
    });
  });

  test("should return 400 for a validation error", () => {
    const error = new Error("Invalid input");
    error.statusCode = 400;

    errorMiddleware(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: "Invalid input",
    });
  });

  test("should return 500 for an unexpected error", () => {
    const error = new Error("Database connection failed");

    errorMiddleware(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      message: "Internal server error",
    });
  });

  test("should not expose internal error details for a 500 error", () => {
    const error = new Error("Sensitive database information");

    errorMiddleware(error, req, res, next);

    const responseBody = res.json.mock.calls[0][0];

    expect(responseBody.message).toBe("Internal server error");
    expect(JSON.stringify(responseBody)).not.toContain(
      "Sensitive database information"
    );
  });
});
