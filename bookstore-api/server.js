const express   = require("express");
const mongoose  = require("mongoose");
require("dotenv").config();

const bookRoutes = require("./routes/books");
const { requestLogger, notFound, errorHandler } = require("./middleware/errorMiddleware");

// ─────────────────────────────────────────────
//  App Initialization
// ─────────────────────────────────────────────
const app  = express();
const PORT = process.env.PORT || 5000;

// ─────────────────────────────────────────────
//  Built-in Middleware
// ─────────────────────────────────────────────
app.use(express.json());           // Parse JSON request bodies
app.use(express.urlencoded({ extended: true }));

// ─────────────────────────────────────────────
//  Custom Request Logger Middleware
// ─────────────────────────────────────────────
app.use(requestLogger);

// ─────────────────────────────────────────────
//  Welcome Route
// ─────────────────────────────────────────────
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to the Online Bookstore Management API",
    version: "1.0.0",
    endpoints: {
      getAllBooks:    "GET    /api/books",
      searchBooks:   "GET    /api/books?author=xyz&genre=abc&page=1&limit=10",
      getSingleBook: "GET    /api/books/:id",
      addBook:       "POST   /api/books",
      updateBook:    "PUT    /api/books/:id",
      deleteBook:    "DELETE /api/books/:id",
    },
  });
});

// ─────────────────────────────────────────────
//  API Routes
// ─────────────────────────────────────────────
app.use("/api/books", bookRoutes);

// ─────────────────────────────────────────────
//  Error Handling Middleware (must be LAST)
// ─────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─────────────────────────────────────────────
//  Database Connection → Start Server
// ─────────────────────────────────────────────
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("✅  Connected to MongoDB successfully");
    app.listen(PORT, () => {
      console.log(`🚀  Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌  MongoDB connection failed:", err.message);
    process.exit(1);
  });
