const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require('mongoose');

dotenv.config(); // ← Move this to the top!

const PORT = process.env.PORT || 5000;
const app = express();

// Middlewares
app.use(cors({ origin: "*" }));

app.use(express.json());                    // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse ormData & URL-encoded bodies ← This fixes your error!

// Remove body-parser completely — not needed anymore

// Routes
const { rout } = require("./Router"); // Make sure this file exports 'rout' correctly
app.use("/", rout);

// Test route
app.get('/', (req, res) => {
   res.send("hello world");
});

// Database connection
mongoose.set('strictQuery', true);

mongoose.connect(process.env.URI)
  .then(() => {
    console.log("database is connected");
  })
  .catch(err => {
    console.log("DB Connection Error:", err.message);
  });

// Start server
app.listen(PORT, () => {
   console.log(`Connected to a server running on port ${PORT}`);
});