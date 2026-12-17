
const express = require('express');
const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

// CREATE OR UPDATE BUDGET
router.post('/', async (req, res) => {
  try {
    const { category, amount, month, year } = req.body;

    const budgetAmount = Number(amount);
    const budgetMonth = Number(month);
    const budgetYear = Number(year);

    if (!category || !Number.isFinite(budgetAmount) ||
        budgetAmount <= 0 || !Number.isInteger(budgetMonth) ||
        budgetMonth < 1 || budgetMonth > 12 ||
        !Number.isInteger(budgetYear) || budgetYear < 2000) {
      return res.status(400).json({
        message: 'Provide a valid category, amount, month and year'
      });
    }

    const budget = await Budget.findOneAndUpdate(
      {
        user: req.userId,
        category: category.trim(),
        month: budgetMonth,
        year: budgetYear
      },
      { $set: { amount: budgetAmount } },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(201).json({
      message: 'Budget saved successfully',
      budget
    });
  } catch (error) {
    console.error('Budget save error:', error.message);
    res.status(500).json({ message: 'Failed to save budget' });
  }
});

// GET BUDGETS WITH SPENDING
router.get('/', async (req, res) => {
  try {
    const now = new Date();
    const month = Number(req.query.month) || now.getMonth() + 1;
    const year = Number(req.query.year) || now.getFullYear();

    if (!Number.isInteger(month) || month < 1 || month > 12 ||
        !Number.isInteger(year) || year < 2000) {
      return res.status(400).json({ message: 'Invalid month or year' });
    }

    const budgets = await Budget.find({
      user: req.userId,
      month,
      year
    });

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 1);

    const spending = await Transaction.aggregate([
      {
        $match: {
          user: new (require('mongoose').Types.ObjectId)(req.userId),
          type: 'expense',
          date: { $gte: startDate, $lt: endDate }
        }
      },
      {
        $group: {
          _id: '$category',
          spent: { $sum: '$amount' }
        }
      }
    ]);

    const result = budgets.map(budget => {
      const spent = spending.find(
        item => item._id === budget.category
      )?.spent || 0;

      return {
        ...budget.toObject(),
        spent,
        remaining: budget.amount - spent,
        percentage: Math.round((spent / budget.amount) * 100)
      };
    });

    res.json({ month, year, budgets: result });
  } catch (error) {
    console.error('Budget fetch error:', error.message);
    res.status(500).json({ message: 'Failed to fetch budgets' });
  }
});

// DELETE BUDGET
router.delete('/:id', async (req, res) => {
  try {
    const budget = await Budget.findOneAndDelete({
      _id: req.params.id,
      user: req.userId
    });

    if (!budget) {
      return res.status(404).json({ message: 'Budget not found' });
    }

    res.json({ message: 'Budget deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: 'Failed to delete budget' });
  }
});

module.exports = router;
