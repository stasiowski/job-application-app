require("dotenv").config({ quiet: true });

const PORT = process.env.PORT || 3001;
const uri =
  process.env.NODE_ENV === "test"
    ? process.env.TEST_MONGODB_URI
    : process.env.MONGODB_URI;

// Logins need SECRET, so stop if it's missing.
if (!process.env.SECRET) {
  throw new Error("SECRET is not set. Add it to backend/.env before starting the server.");
}

module.exports = { uri, PORT };
