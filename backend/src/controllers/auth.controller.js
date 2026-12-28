
const {
  registerSchema,
  loginSchema,
} = require("../validators/auth.validator");

const {
  registerUser,
  loginUser,
} = require("../services/auth.service");

const register = async (req, res, next) => {
  try {
    const validation = registerSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    const user = await registerUser(validation.data);

    return res.status(201).json({
      message: "User registered successfully",
      user,
    });
  } catch (error) {
    if (error.statusCode === 409) {
      return res.status(409).json({
        message: error.message,
      });
    }
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Validation failed",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    const result = await loginUser(validation.data);

    return res.status(200).json({
      message: "Login successful",
      token: result.token,
    });
  } catch (error) {
    if (error.statusCode === 401) {
      return res.status(401).json({
        message: error.message,
      });
    }

    next(error);
  }
};

module.exports = {
  register,
  login,
};
