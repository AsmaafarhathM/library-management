const express = require('express');
const router = express.Router();

const borrowingController = require('../controllers/borrowingController');

// Borrow a book
router.post('/', borrowingController.borrowBook);
router.get('/active', borrowingController.getActiveBorrowings);
router.post('/:id/return', borrowingController.returnBook);
router.post('/:id/pay', borrowingController.payFine);
router.get('/returned', borrowingController.getReturnedBorrowings);

module.exports = router;