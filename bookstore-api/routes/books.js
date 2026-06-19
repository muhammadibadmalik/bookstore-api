const express = require("express");
const router  = express.Router();

const {
  getAllBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
} = require("../controllers/bookController");

// GET  /api/books          – all books (supports ?author=&genre=&page=&limit=)
// POST /api/books          – create a new book
router.route("/").get(getAllBooks).post(createBook);

// GET    /api/books/:id    – single book
// PUT    /api/books/:id    – update book
// DELETE /api/books/:id    – delete book
router.route("/:id").get(getBookById).put(updateBook).delete(deleteBook);

module.exports = router;
