
const express = require('express');
const { GoogleGenAI } = require('@google/genai');
const authMiddleware = require('../middleware/authMiddleware');
const Transaction = require('../models/Transaction');

const protect = authMiddleware.protect || authMiddleware;
const router = express.Router();

if (typeof protect === 'function') {
  router.use(protect);
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const MODELS_TO_TRY = [
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
  'gemini-4-hydrogen'
];

async function generateWithFallback(prompt) {
  let lastError = null;

  for (const modelName of MODELS_TO_TRY) {
    try {
      return await ai.models.generateContent({
        model: modelName,
        contents: prompt
      });
    } catch (err) {
      lastError = err;

      if ([503, 429, 404].includes(err.status)) {
        console.warn(`[AI Fallback] ${modelName} failed. Trying next model...`);
        continue;
      }

      throw err;
    }
  }

  throw lastError || new Error('All Gemini models are unavailable');
}

// AI EXPENSE EXTRACTION
router.post('/parse-expense', async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== 'string' || text.trim().length > 500) {
      return res.status(400).json({
        message: 'Enter an expense description (maximum 500 characters)'
      });
    }

    const prompt = `Extract the transaction from this text: "${text.trim()}"

Return ONLY valid JSON:
{
  "title": "short transaction title",
  "amount": 0,
  "type": "expense",
  "category": "Food",
  "notes": ""
}

Categories: Food, Transport, Shopping, Bills, Entertainment, Health, Education, Travel, Salary, Other.
If income, use type "income".
Never invent an amount. Use 0 if no amount is present.`;

    const response = await generateWithFallback(prompt);

    const raw = response.text.trim();
    const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    const parsed = JSON.parse(cleaned);

    if (
      typeof parsed.amount !== 'number' ||
      parsed.amount < 0 ||
      !['income', 'expense'].includes(parsed.type)
    ) {
      throw new Error('Invalid AI response');
    }

    res.json({
      message: 'Transaction extracted successfully',
      transaction: parsed
    });
  } catch (error) {
    console.error('Gemini Expense Error:', error);
    res.status(500).json({
      message: error.message || 'AI request failed',
      status: error.status || 'unavailable'
    });
  }
});

// AI FINANCIAL INSIGHTS
router.get('/insights', async (req, res) => {
  try {
    if (!req.userId) {
      return res.status(401).json({
        message: 'Authentication required'
      });
    }

    const transactions = await Transaction.find({
      user: req.userId
    })
      .sort({ date: -1 })
      .limit(100)
      .lean();

    if (transactions.length === 0) {
      return res.json({
        insights: 'Add some income and expense transactions to receive personalized financial insights.'
      });
    }

    const income = transactions
      .filter(item => item.type === 'income')
      .reduce((sum, item) => sum + Number(item.amount), 0);

    const expenses = transactions
      .filter(item => item.type === 'expense')
      .reduce((sum, item) => sum + Number(item.amount), 0);

    const categoryTotals = {};

    transactions
      .filter(item => item.type === 'expense')
      .forEach(item => {
        const category = item.category || 'Other';
        categoryTotals[category] =
          (categoryTotals[category] || 0) + Number(item.amount);
      });

    const prompt = `
You are a helpful personal finance assistant.

Analyze the following financial information from the user's latest ${transactions.length} transactions.

Total recorded income: ₹${income}
Total recorded expenses: ₹${expenses}
Recorded balance: ₹${income - expenses}

Expense categories:
${JSON.stringify(categoryTotals)}

Provide:
1. A short summary of spending habits.
2. The highest spending category.
3. Any possible overspending concerns.
4. Three practical money-saving suggestions.
5. One positive financial habit to develop.

Use simple, encouraging language.
Use Indian Rupees.
Do not invent financial information.
Mention that the analysis covers only the supplied transactions, not necessarily the entire month.

Format the response with clear headings and bullet points.
`;

    const response = await generateWithFallback(prompt);

    res.json({
      message: 'Financial insights generated successfully',
      insights: response.text
    });

  } catch (error) {
    console.error('Gemini Insights Error:', error);

    res.status(500).json({
      message: error.message || 'Could not generate financial insights',
      status: error.status || 'unavailable'
    });
  }
});

module.exports = router;
