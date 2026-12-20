
const Book = require('./Book');
const Borrowing = require('./Borrowing');

// One Book can have many Borrowings
Book.hasMany(Borrowing, {
    foreignKey: 'bookId'
});

// One Borrowing belongs to one Book
Borrowing.belongsTo(Book, {
    foreignKey: 'bookId'
});

module.exports = {
    Book,
    Borrowing
};
