const { Book, Borrowing } = require('../models');
const { fn, col, where, Op } = require('sequelize');

const createBorrowingForBook = async (book, transaction) => {
    if (!book) {
        throw new Error('Book not found');
    }

    if (book.availableCopies < 1) {
        throw new Error('No copies available');
    }

    const borrowedAt = new Date();

    const dueAt = new Date(
        borrowedAt.getTime() + 60 * 60 * 1000
    );

    await book.update({
        availableCopies: book.availableCopies - 1
    }, { transaction });

    return Borrowing.create({
        bookId: book.id,
        borrowedAt,
        dueAt,
        status: 'borrowed'
    }, { transaction });
};

const borrowBook = async (bookId) => {
    const transaction = await Book.sequelize.transaction();

    try {
        const book = await Book.findByPk(bookId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        const borrowing = await createBorrowingForBook(book, transaction);

        await transaction.commit();

        return borrowing;

    } catch (error) {
        await transaction.rollback();
        throw error;
    }
};

const borrowBookByTitle = async (title) => {
    const transaction = await Book.sequelize.transaction();

    try {
        const normalizedTitle = title.trim().toLowerCase();

        const book = await Book.findOne({
            where: where(fn('LOWER', col('title')), normalizedTitle),
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        const borrowing = await createBorrowingForBook(book, transaction);

        await transaction.commit();

        return borrowing;

    } catch (error) {
        await transaction.rollback();
        throw error;
    }
};

const getActiveBorrowings = async () => {
    const borrowings = await Borrowing.findAll({
        where: {
            status: {
                [Op.in]: ['borrowed', 'pending_payment']
            }
        },
        include: [
            {
                model: Book,
                attributes: ['id', 'title']
            }
        ],
        order: [['borrowedAt', 'DESC']]
    });

    return borrowings;
};

const returnBook = async (borrowingId) => {
    const transaction = await Book.sequelize.transaction();

    try {
        const borrowing = await Borrowing.findByPk(borrowingId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!borrowing) {
            throw new Error('Borrowing record not found');
        }

        if (borrowing.status !== 'borrowed') {
            throw new Error('This book cannot be returned');
        }

        const currentTime = new Date();

        let fineAmount = 0;

        if (currentTime > borrowing.dueAt) {
            const overdueMilliseconds =
                currentTime - new Date(borrowing.dueAt);

            const overdueHours = Math.ceil(
                overdueMilliseconds / (60 * 60 * 1000)
            );

            fineAmount = overdueHours * 10;
        }

        // If there is a fine, wait for payment
        if (fineAmount > 0) {
            await borrowing.update({
                fineAmount,
                status: 'pending_payment'
            }, { transaction });

            await transaction.commit();

            return {
                message: 'Fine payment required',
                fineAmount,
                borrowing
            };
        }

        // If there is no fine, return the book immediately
        await borrowing.update({
            fineAmount: 0,
            finePaid: true,
            returnedAt: currentTime,
            status: 'returned'
        }, { transaction });

        const book = await Book.findByPk(borrowing.bookId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        await book.update({
            availableCopies: book.availableCopies + 1
        }, { transaction });

        await transaction.commit();

        return {
            message: 'Book returned successfully',
            fineAmount: 0,
            borrowing
        };

    } catch (error) {
        await transaction.rollback();
        throw error;
    }
};

const payFine = async (borrowingId) => {
    const transaction = await Book.sequelize.transaction();

    try {
        const borrowing = await Borrowing.findByPk(borrowingId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!borrowing) {
            throw new Error('Borrowing record not found');
        }

        if (borrowing.status !== 'pending_payment') {
            throw new Error('No pending fine payment');
        }

        if (borrowing.finePaid) {
            throw new Error('Fine already paid');
        }

        const book = await Book.findByPk(borrowing.bookId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!book) {
            throw new Error('Book not found');
        }

        const currentTime = new Date();

        await borrowing.update({
            finePaid: true,
            returnedAt: currentTime,
            status: 'returned'
        }, { transaction });

        await book.update({
            availableCopies: book.availableCopies + 1
        }, { transaction });

        await transaction.commit();

        return {
            message: 'Fine paid successfully. Book returned.',
            borrowing
        };

    } catch (error) {
        await transaction.rollback();
        throw error;
    }
};

const getReturnedBorrowings = async () => {
    return await Borrowing.findAll({
        where: {
            status: 'returned'
        },
        include: [
            {
                model: Book,
                attributes: ['id', 'title']
            }
        ],
        order: [['returnedAt', 'DESC']]
    });
};

module.exports = {
    borrowBook,
    borrowBookByTitle,
    getActiveBorrowings,
    returnBook,
    payFine,
    getReturnedBorrowings
};