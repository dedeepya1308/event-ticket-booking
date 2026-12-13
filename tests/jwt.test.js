
const { generateToken } = require("../src/utils/jwt");
const jwt = require("jsonwebtoken");

describe("JWT Utility", () => {
  const originalSecret = process.env.JWT_SECRET;

  afterEach(() => {
    process.env.JWT_SECRET = originalSecret;
  });

  test("should generate a valid JWT token", () => {
    process.env.JWT_SECRET = "test-secret";

    const user = {
      id: 1,
      role: "USER",
    };

    const token = generateToken(user);
    const decoded = jwt.verify(token, "test-secret");

    expect(decoded.userId).toBe(1);
    expect(decoded.role).toBe("USER");
  });

  test("should throw an error when JWT_SECRET is missing", () => {
    delete process.env.JWT_SECRET;

    expect(() =>
      generateToken({ id: 1, role: "USER" })
    ).toThrow("JWT_SECRET is not configured");
  });
});
