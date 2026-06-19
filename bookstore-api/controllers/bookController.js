const Book = require("../models/Book");

// ─────────────────────────────────────────────
//  GET /api/books
//  Get all books with optional search & pagination
// ─────────────────────────────────────────────
const getAllBooks = async (req, res, next) => {
  try {
    const { author, genre, page = 1, limit = 10 } = req.query;

    // Build dynamic filter object
    const filter = {};
    if (author) filter.author = { $regex: author, $options: "i" };
    if (genre)  filter.genre  = { $regex: genre,  $options: "i" };

    // Pagination calculations
    const pageNum  = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip     = (pageNum - 1) * limitNum;

    const [books, total] = await Promise.all([
      Book.find(filter).skip(skip).limit(limitNum).sort({ createdAt: -1 }),
      Book.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
      count: books.length,
      data: books,
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
//  GET /api/books/:id
//  Get a single book by ID
// ─────────────────────────────────────────────
const getBookById = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        error: "Book not found",
        message: `No book found with ID: ${req.params.id}`,
      });
    }

    res.status(200).json({ success: true, data: book });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
//  POST /api/books
//  Add a new book
// ─────────────────────────────────────────────
const createBook = async (req, res, next) => {
  try {
    const { title, author, genre, price, publishedDate, inStock } = req.body;

    // Manual check for required fields (on top of Mongoose validation)
    if (!title || !author || price === undefined) {
      return res.status(400).json({
        success: false,
        error: "Bad Request",
        message: "title, author, and price are required fields",
      });
    }

    const book = await Book.create({
      title,
      author,
      genre,
      price,
      publishedDate,
      inStock,
    });

    res.status(201).json({
      success: true,
      message: "Book added successfully",
      data: book,
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
//  PUT /api/books/:id
//  Update an existing book by ID
// ─────────────────────────────────────────────
const updateBook = async (req, res, next) => {
  try {
    const { title, author, price } = req.body;

    // If any required field is explicitly being cleared, reject
    if (title === "" || author === "" || price === null) {
      return res.status(400).json({
        success: false,
        error: "Bad Request",
        message: "title, author, and price cannot be empty",
      });
    }

    const book = await Book.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,           // return updated document
        runValidators: true, // run schema validators on update
      }
    );

    if (!book) {
      return res.status(404).json({
        success: false,
        error: "Book not found",
        message: `No book found with ID: ${req.params.id}`,
      });
    }

    res.status(200).json({
      success: true,
      message: "Book updated successfully",
      data: book,
    });
  } catch (err) {
    next(err);
  }
};

// ─────────────────────────────────────────────
//  DELETE /api/books/:id
//  Delete a book by ID
// ─────────────────────────────────────────────
const deleteBook = async (req, res, next) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);

    if (!book) {
      return res.status(404).json({
        success: false,
        error: "Book not found",
        message: `No book found with ID: ${req.params.id}`,
      });
    }

    res.status(200).json({
      success: true,
      message: "Book deleted successfully",
      data: book,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllBooks, getBookById, createBook, updateBook, deleteBook };
