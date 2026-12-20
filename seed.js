const { Op } = require('sequelize');
const sequelize = require('./config/database');
const { Book, Borrowing } = require('./models');

const sampleBooks = [
    { title: 'Clean Code', totalCopies: 3 },
    { title: 'Atomic Habits', totalCopies: 4 },
    { title: 'The Pragmatic Programmer', totalCopies: 2 },
    { title: 'Deep Work', totalCopies: 3 },
    { title: 'Eloquent JavaScript', totalCopies: 5 },
    { title: 'Rich Dad Poor Dad', totalCopies: 2 }
];

async function seed() {
    try {
        await sequelize.authenticate();
        console.log('Database connected successfully!');

        await sequelize.sync();

        const booksByTitle = {};

        for (const item of sampleBooks) {
            const [book] = await Book.findOrCreate({
                where: { title: item.title },
                defaults: {
                    title: item.title,
                    totalCopies: item.totalCopies,
                    availableCopies: item.totalCopies
                }
            });

            booksByTitle[book.title] = book;
        }

        const now = Date.now();
        const minute = 60 * 1000;
        const hour = 60 * minute;

            // 1. Active overdue borrow (click "Return Book" to trigger a fine)
            const hasOverdueBorrow = await Borrowing.findOne({
                where: {
                    status: 'borrowed',
                    dueAt: { [Op.lt]: new Date(now) }
                }
            });

            if (!hasOverdueBorrow && booksByTitle['Deep Work'].availableCopies > 0) {
                await booksByTitle['Deep Work'].update({
                    availableCopies: booksByTitle['Deep Work'].availableCopies - 1
                });

                        await Borrowing.create({
                            bookId: booksByTitle['Deep Work'].id,
                            borrowedAt: new Date(now - 3 * hour),
                            dueAt: new Date(now - 2 * hour),
                            fineAmount: 0,
                            finePaid: false,
                            status: 'borrowed'
                        });

                    console.log('Seeded overdue borrowed book: Deep Work');
                }

                // 2. Return awaiting fine payment (shows "Pay Fine" button)
                const hasPendingFine = await Borrowing.findOne({
                    where: { status: 'pending_payment' }
                });

                if (!hasPendingFine && booksByTitle['The Pragmatic Programmer'].availableCopies > 0) {
                    await booksByTitle['The Pragmatic Programmer'].update({
                        availableCopies: booksByTitle['The Pragmatic Programmer'].availableCopies - 1
                    });

                    await Borrowing.create({
                        bookId: booksByTitle['The Pragmatic Programmer'].id,
                        borrowedAt: new Date(now - 4 * hour),
                        dueAt: new Date(now - 3 * hour),
                        fineAmount: 30,
                        finePaid: false,
                        status: 'pending_payment'
                    });

                    console.log('Seeded pending fine payment: The Pragmatic Programmer (₹30.00)');
                }

                // 3. Returned without fine
                const hasNormalReturn = await Borrowing.findOne({
                    where: {
                        status: 'returned',
                        fineAmount: 0
                    }
                });

                if (!hasNormalReturn) {
                    await Borrowing.create({
                        bookId: booksByTitle['Rich Dad Poor Dad'].id,
                        borrowedAt: new Date(now - 24 * hour),
                        dueAt: new Date(now - 23 * hour),
                        returnedAt: new Date(now - 23.5 * hour),
                        fineAmount: 0,
                        finePaid: true,
                        status: 'returned'
                    });

                        console.log('Seeded normal return: Rich Dad Poor Dad');
                    }

                    // 4. Returned with fine paid
                    const hasReturnWithFine = await Borrowing.findOne({
                        where: {
                            status: 'returned',
                            fineAmount: { [Op.gt]: 0 }
                        }
                    });

                    if (!hasReturnWithFine) {
                        await Borrowing.create({
                            bookId: booksByTitle['Eloquent JavaScript'].id,
                            borrowedAt: new Date(now - 48 * hour),
                            dueAt: new Date(now - 47 * hour),
                            returnedAt: new Date(now - 45 * hour),
                            fineAmount: 20,
                            finePaid: true,
                            status: 'returned'
                        });

                        console.log('Seeded return with fine paid: Eloquent JavaScript (₹20.00)');
                    }

                    console.log('Seeding complete!');
                } catch (error) {
                    console.error('Error seeding database:', error);
                    process.exitCode = 1;
                } finally {
                    await sequelize.close();
                }
            }

            seed();
