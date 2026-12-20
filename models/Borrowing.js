
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Borrowing = sequelize.define('Borrowing', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    borrowedAt: {
        type: DataTypes.DATE,
        allowNull: false
    },

    dueAt: {
        type: DataTypes.DATE,
        allowNull: false
    },

    returnedAt: {
        type: DataTypes.DATE,
        allowNull: true
    },

    fineAmount: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0
    },

    finePaid: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },

    status: {
        type: DataTypes.ENUM(
            'borrowed',
            'pending_payment',
            'returned'
        ),
        defaultValue: 'borrowed'
    }
});

module.exports = Borrowing;
