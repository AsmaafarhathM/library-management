
const api = axios.create({
    baseURL: '/api'
});

const borrowForm = document.getElementById('borrow-form');
const bookTitleInput = document.getElementById('book-title');
const message = document.getElementById('message');

const borrowedBooks = document.getElementById('borrowed-books');
const returnedBooks = document.getElementById('returned-books');


// Borrow a book
borrowForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    try {
        const title = bookTitleInput.value.trim();

        if (!title) {
            message.textContent = 'Please enter a book name';
            message.style.color = 'red';
            return;
        }

        const response = await api.post('/borrowings', {
            title: title
        });

        message.textContent = response.data.message;
        message.style.color = 'green';

        borrowForm.reset();

        loadBorrowedBooks();

    } catch (error) {
        message.textContent =
            error.response?.data?.message || 'Unable to borrow book';

        message.style.color = 'red';
    }
});


function formatDate(dateString) {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString();
}

function showMessage(text, color) {
    message.textContent = text;
    message.style.color = color;
}

function renderBorrowedBooks(books) {
    borrowedBooks.innerHTML = '';

    if (!books.length) {
        const empty = document.createElement('p');
        empty.className = 'empty-state';
        empty.textContent = 'No borrowed books yet.';
        borrowedBooks.appendChild(empty);
        return;
    }

    books.forEach((borrowing) => {
        const card = document.createElement('div');
        card.className = 'book-card';

        const title = document.createElement('h3');
        title.textContent = borrowing.Book?.title || `Book #${borrowing.bookId}`;
        card.appendChild(title);

        const borrowedAt = document.createElement('p');
        borrowedAt.textContent = `Borrowed: ${formatDate(borrowing.borrowedAt)}`;
        card.appendChild(borrowedAt);

        const dueAt = document.createElement('p');
        dueAt.textContent = `Due: ${formatDate(borrowing.dueAt)}`;
        card.appendChild(dueAt);

        const button = document.createElement('button');

        if (borrowing.status === 'pending_payment') {
            const fine = document.createElement('p');
            fine.className = 'fine-text';
            fine.textContent = `Fine Pending: ₹${Number(borrowing.fineAmount).toFixed(2)}`;
            card.appendChild(fine);

            button.textContent = 'Pay Fine';
            button.className = 'pay-btn';
            button.addEventListener('click', () => payFine(borrowing.id));
        } else {
            const estimatedFine = Number(borrowing.estimatedFine || 0);

            if (borrowing.isOverdue && estimatedFine > 0) {
                const fine = document.createElement('p');
                fine.className = 'fine-text';
                fine.textContent = `Overdue Estimated Fine: ₹${estimatedFine.toFixed(2)}`;
                card.appendChild(fine);
            }

            button.textContent = 'Return Book';
            button.className = 'return-btn';
            button.addEventListener('click', () => returnBook(borrowing.id));
        }

        card.appendChild(button);
        borrowedBooks.appendChild(card);
    });
}

function renderReturnedBooks(books) {
    returnedBooks.innerHTML = '';

    if (!books.length) {
        const empty = document.createElement('p');
        empty.className = 'empty-state';
        empty.textContent = 'No returned books yet.';
        returnedBooks.appendChild(empty);
        return;
    }

    books.forEach((borrowing) => {
        const card = document.createElement('div');
        card.className = 'book-card';

        const title = document.createElement('h3');
        title.textContent = borrowing.Book?.title || `Book #${borrowing.bookId}`;
        card.appendChild(title);

        const borrowedAt = document.createElement('p');
        borrowedAt.textContent = `Borrowed: ${formatDate(borrowing.borrowedAt)}`;
        card.appendChild(borrowedAt);

        const returnedAt = document.createElement('p');
        returnedAt.textContent = `Returned: ${formatDate(borrowing.returnedAt)}`;
        card.appendChild(returnedAt);

        const fine = document.createElement('p');
        const amount = Number(borrowing.fineAmount || 0);
        fine.textContent = amount > 0
            ? `Fine Paid: ₹${amount.toFixed(2)}`
            : 'Fine: None';
        card.appendChild(fine);

        returnedBooks.appendChild(card);
    });
}

async function returnBook(borrowingId) {
    try {
        const response = await api.post(`/borrowings/${borrowingId}/return`);
        const hasFine = Number(response.data.fineAmount) > 0;

        showMessage(
            hasFine
                ? `${response.data.message}: ₹${Number(response.data.fineAmount).toFixed(2)}`
                : response.data.message,
            hasFine ? '#b45309' : 'green'
        );

        loadBorrowedBooks();
        loadReturnedBooks();
    } catch (error) {
        showMessage(
            error.response?.data?.message || 'Unable to return book',
            'red'
        );
    }
}

async function payFine(borrowingId) {
    try {
        const response = await api.post(`/borrowings/${borrowingId}/pay`);

        showMessage(response.data.message, 'green');

        loadBorrowedBooks();
        loadReturnedBooks();
    } catch (error) {
        showMessage(
            error.response?.data?.message || 'Unable to pay fine',
            'red'
        );
    }
}

// Load borrowed books
async function loadBorrowedBooks() {
    try {
        const response = await api.get('/borrowings/active');
        renderBorrowedBooks(response.data);
    } catch (error) {
        console.log('Error loading borrowed books:', error);
        showMessage('Unable to load borrowed books', 'red');
    }
}


// Load returned books
async function loadReturnedBooks() {
    try {
        const response = await api.get('/borrowings/returned');
        renderReturnedBooks(response.data);
    } catch (error) {
        console.log('Error loading returned books:', error);
        showMessage('Unable to load returned books', 'red');
    }
}


// Load data when page opens
loadBorrowedBooks();
loadReturnedBooks();
