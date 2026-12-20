const express = require('express');
const cors = require('cors');

const bookRoutes = require('./routes/bookRoutes');
const borrowingRoutes = require('./routes/borrowingRoutes');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

app.use('/api/books', bookRoutes);
app.use('/api/borrowings', borrowingRoutes);

module.exports = app;