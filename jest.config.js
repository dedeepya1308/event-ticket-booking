
module.exports = {
    testEnvironment: "node",
    testMatch: ["**/tests/**/*.test.js"],
    testPathIgnorePatterns: [
        "/node_modules/",
        "/tests/auth.test.js",
        "/tests/event.test.js",
        "/tests/booking.test.js"
    ],
    verbose: true
};
