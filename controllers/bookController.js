const Book = require('../models/Book');

// Add a new book
exports.addBook = async (req, res) => {
    try {
        const { title, totalCopies } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: 'Book title is required'
            });
        }

        const copies = Number(totalCopies ?? 1);

        if (!Number.isInteger(copies) || copies < 1) {
            return res.status(400).json({
                message: 'Total copies must be at least 1'
            });
        }

        const book = await Book.create({
            title: title.trim(),
            totalCopies: copies,
            availableCopies: copies
        });

        res.status(201).json({
            message: 'Book added successfully',
            book
        });

    } catch (error) {
        res.status(500).json({
            message: 'Failed to add book',
            error: error.message
        });
    }
};


// Get all books
exports.getBooks = async (req, res) => {
    try {
        const books = await Book.findAll({
            order: [['id', 'ASC']]
        });

        res.status(200).json(books);

    } catch (error) {
        res.status(500).json({
            message: 'Failed to retrieve books',
            error: error.message
        });
    }
};
