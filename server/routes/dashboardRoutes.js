
const express = require('express');
const Transaction = require('../models/Transaction');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const transactions = await Transaction.find({
      user: req.userId
    }).sort({ date: -1 });

    const totalIncome = transactions
      .filter(item => item.type === 'income')
      .reduce((sum, item) => sum + item.amount, 0);

    const totalExpenses = transactions
      .filter(item => item.type === 'expense')
      .reduce((sum, item) => sum + item.amount, 0);

    const balance = totalIncome - totalExpenses;

    res.json({
      totalIncome,
      totalExpenses,
      balance,
      transactionCount: transactions.length,
      recentTransactions: transactions.slice(0, 5)
    });

  } catch (error) {
    console.error('Dashboard error:', error.message);
    res.status(500).json({
      message: 'Unable to load dashboard'
    });
  }
});

module.exports = router;
