
const express = require('express');
const Transaction = require('../models/Transaction');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

// All transaction routes require login
router.use(protect);

// ADD TRANSACTION
router.post('/', async (req, res) => {
  try {
    const { title, amount, type, category, date, notes } = req.body;

    if (!title || !category || !type || amount === undefined) {
      return res.status(400).json({
        message: 'Please provide title, amount, type and category'
      });
    }

    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({
        message: 'Type must be income or expense'
      });
    }

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({
        message: 'Amount must be greater than zero'
      });
    }

    const transaction = await Transaction.create({
      user: req.userId,
      title: title.trim(),
      amount: numericAmount,
      type,
      category: category.trim(),
      date: date || new Date(),
      notes: notes || ''
    });

    res.status(201).json({
      message: 'Transaction added successfully',
      transaction
    });
  } catch (error) {
    console.error('Add transaction error:', error.message);
    res.status(500).json({ message: 'Failed to add transaction' });
  }
});

// GET ALL TRANSACTIONS FOR LOGGED-IN USER
router.get('/', async (req, res) => {
  try {
    const transactions = await Transaction.find({
      user: req.userId
    }).sort({ date: -1 });

    res.json({
      count: transactions.length,
      transactions
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch transactions' });
  }
});

// UPDATE TRANSACTION
router.put('/:id', async (req, res) => {
  try {
    const allowedFields = ['title', 'amount', 'type', 'category', 'date', 'notes'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.amount !== undefined) {
      updates.amount = Number(updates.amount);

      if (!Number.isFinite(updates.amount) || updates.amount <= 0) {
        return res.status(400).json({
          message: 'Amount must be greater than zero'
        });
      }
    }

    if (updates.type !== undefined &&
        !['income', 'expense'].includes(updates.type)) {
      return res.status(400).json({
        message: 'Type must be income or expense'
      });
    }

    if (updates.title !== undefined) updates.title = updates.title.trim();
    if (updates.category !== undefined) updates.category = updates.category.trim();

    const transaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      updates,
      { new: true, runValidators: true }
    );

    if (!transaction) {
      return res.status(404).json({
        message: 'Transaction not found'
      });
    }

    res.json({
      message: 'Transaction updated successfully',
      transaction
    });
  } catch (error) {
    res.status(400).json({ message: 'Failed to update transaction' });
  }
});

// DELETE TRANSACTION
router.delete('/:id', async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      user: req.userId
    });

    if (!transaction) {
      return res.status(404).json({
        message: 'Transaction not found'
      });
    }

    res.json({ message: 'Transaction deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: 'Failed to delete transaction' });
  }
});

module.exports = router;
