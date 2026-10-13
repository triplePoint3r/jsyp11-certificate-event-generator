const fs = require("fs");
const path = require("path");

const DATA_FILE = path.join(__dirname, "participants.json");

function json(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
    body: JSON.stringify(body),
  };
}

function normalizeEmail(value) {
  return String(value || "")
    .trim()
    .toLowerCase();
}

exports.handler = async (event) => {
  // Allow POST requests only
  if (event.httpMethod !== "POST") {
    return json(405, {
      success: false,
      message: "Method Not Allowed",
    });
  }

  try {
    const data = JSON.parse(event.body || "{}");

    // Extract the email address only
    const email = normalizeEmail(data.email);

    // Validate the email input
    if (!email) {
      return json(400, {
        success: false,
        message: "Please enter your email address",
      });
    }

    // Check whether the participants file exists
    if (!fs.existsSync(DATA_FILE)) {
      console.error("participants.json is missing");

      return json(500, {
        success: false,
        message: "Participant data is unavailable on the server",
      });
    }

    // Read the participants
    const participants = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));

    // Search for the email address
    if (!Object.prototype.hasOwnProperty.call(participants, email)) {
      return json(404, {
        success: false,
        message: "Email address not found in our records",
      });
    }

    // Email verification successful
    return json(200, {
      success: true,
      message: "Email address verified successfully",
    });
  } catch (error) {
    console.error("Verification error:", error);

    return json(500, {
      success: false,
      message: "An internal server error occurred",
    });
  }
};
