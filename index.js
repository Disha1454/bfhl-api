const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// --- personalize via env on Render ---
const FULL_NAME_LOWER = (process.env.FULL_NAME_LOWER || "john_doe").toLowerCase();
const DOB_DDMMYYYY   = process.env.DOB_DDMMYYYY || "17091999";
const EMAIL          = process.env.EMAIL || "john@xyz.com";
const ROLL_NUMBER    = process.env.ROLL_NUMBER || "ABCD123";
// -------------------------------------

const userId = `${FULL_NAME_LOWER}_${DOB_DDMMYYYY}`;

const isNumericString = (s) => /^-?\d+$/.test(s);
const isAlphaString   = (s) => /^[A-Za-z]+$/.test(s);

app.get("/", (_req, res) => res.send("BFHL API up")); // simple health check (optional)

// REQUIRED: POST /bfhl
app.post("/bfhl", (req, res) => {
  try {
    const data = req.body?.data;
    if (!Array.isArray(data)) {
      return res.status(200).json({
        is_success: false,
        user_id: userId,
        email: EMAIL,
        roll_number: ROLL_NUMBER,
        odd_numbers: [],
        even_numbers: [],
        alphabets: [],
        special_characters: [],
        sum: "0",
        concat_string: ""
      });
    }

    const odd = [], even = [], alphabets = [], specials = [];
    const letterChars = [];
    let sum = 0;

    for (const raw of data) {
      const item = String(raw);

      if (isNumericString(item)) {
        const n = parseInt(item, 10);
        sum += n;
        (Math.abs(n) % 2 === 0 ? even : odd).push(item);
      } else if (isAlphaString(item)) {
        alphabets.push(item.toUpperCase());
        for (const ch of item) letterChars.push(ch);
      } else {
        specials.push(item);
        // collect letters from mixed strings too (e.g., "AB12")
        const lettersInMixed = item.match(/[A-Za-z]/g);
        if (lettersInMixed) letterChars.push(...lettersInMixed);
      }
    }

    // reverse + alternating caps (Upper, lower, Upper, ...)
    const concat_string = letterChars
      .reverse()
      .map((ch, i) => (i % 2 === 0 ? ch.toUpperCase() : ch.toLowerCase()))
      .join("");

    return res.status(200).json({
      is_success: true,
      user_id: userId,
      email: EMAIL,
      roll_number: ROLL_NUMBER,
      odd_numbers: odd,
      even_numbers: even,
      alphabets: alphabets,
      special_characters: specials,
      sum: String(sum),
      concat_string
    });
  } catch (e) {
    return res.status(200).json({
      is_success: false,
      user_id: userId,
      email: EMAIL,
      roll_number: ROLL_NUMBER,
      odd_numbers: [],
      even_numbers: [],
      alphabets: [],
      special_characters: [],
      sum: "0",
      concat_string: "",
      error: "Unexpected server error"
    });
  }
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
