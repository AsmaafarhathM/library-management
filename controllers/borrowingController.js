const borrowingService = require('../services/borrowingService');

exports.borrowBook = async (req, res) => {
    try {
        const { bookId, title } = req.body;

            let borrowing;

            if (title !== undefined) {
                if (typeof title !== 'string' || !title.trim()) {
                    return res.status(400).json({
                        message: 'Valid book name is required'
                    });
                }

                borrowing = await borrowingService.borrowBookByTitle(title.trim());
            } else {
                if (!bookId || !Number.isInteger(Number(bookId)) || Number(bookId) < 1) {
                    return res.status(400).json({
                        message: 'Valid book name or ID is required'
                    });
                }

                borrowing = await borrowingService.borrowBook(Number(bookId));
            }

            res.status(201).json({
                message: 'Book borrowed successfully',
                borrowing
            });

        } catch (error) {
            const statusCode =
                error.message === 'Book not found' ? 404 :
                    error.message === 'No copies available' ? 400 : 500;

            res.status(statusCode).json({
                message: error.message
            });
        }
    };

    exports.getActiveBorrowings = async (req, res) => {
        try {
            const borrowings = await borrowingService.getActiveBorrowings();

            res.status(200).json(borrowings);

        } catch (error) {
            res.status(500).json({
                message: 'Failed to retrieve borrowed books',
                error: error.message
            });
        }
    };

    exports.returnBook = async (req, res) => {
        try {
            const { id } = req.params;

            const result = await borrowingService.returnBook(id);

            res.status(200).json(result);

        } catch (error) {
            const statusCode =
                error.message === 'Borrowing record not found' ? 404 :
                    error.message === 'This book cannot be returned' ? 400 : 500;

            res.status(statusCode).json({
                message: error.message
            });
        }
    };

    exports.payFine = async (req, res) => {
        try {
            const { id } = req.params;

            const result = await borrowingService.payFine(id);

            res.status(200).json(result);

        } catch (error) {
            const statusCode =
                error.message === 'Borrowing record not found' ||
                    error.message === 'Book not found' ? 404 :
                    error.message === 'No pending fine payment' ||
                        error.message === 'Fine already paid' ? 400 : 500;

            res.status(statusCode).json({
                message: error.message
            });
        }
    };

    exports.getReturnedBorrowings = async (req, res) => {
        try {
            const borrowings = await borrowingService.getReturnedBorrowings();

            res.status(200).json(borrowings);

        } catch (error) {
            res.status(500).json({
                message: 'Failed to retrieve returned books',
                error: error.message
            });
        }
    };