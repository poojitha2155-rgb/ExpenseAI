# ExpenseAI – AI-Powered Expense & Budget Tracker

ExpenseAI is a full-stack personal finance management application that helps users track income and expenses, manage monthly budgets, visualize spending patterns, and receive AI-powered financial insights.

## Features

- **User Authentication:** Secure registration and login using JWT authentication and password hashing.
- **Dashboard:** View total income, expenses, balance, and recent transactions.
- **Transaction Management:** Add, view, edit, delete, and search transactions.
- **AI Expense Assistant:** Convert natural-language expense descriptions into structured transactions using Google Gemini.
- **Budget Management:** Create and monitor monthly category-based budgets.
- **Expense Analytics:** Visualize spending patterns through interactive charts.
- **AI Financial Insights:** Generate personalized spending analysis based on transaction history.
- **Responsive Interface:** Designed for desktop and mobile screens.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Icons | Lucide React |
| API Communication | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| AI Integration | Google Gemini API |
| Version Control | Git, GitHub |

## Project Structure

```text
ExpenseAI/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
└── README.md
```

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/ExpenseAI.git
cd ExpenseAI
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
JWT_SECRET=your_secure_random_secret
```

Start the backend:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually `http://localhost:5173`.

## Environment Variables

Never commit actual API keys, database credentials, passwords, or JWT secrets to GitHub.

## Deployment

Planned deployment:

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

Live application: *Deployment pending.*

## Future Improvements

- Downloadable expense reports.
- Advanced financial analytics.
- Recurring transaction management.
- Improved AI-driven budget recommendations.
- Additional dashboard customization.

## Author

**Poojitha Narayanareddygari**

Aspiring Full-Stack Developer | AI Enthusiast

GitHub: https://github.com/YOUR_USERNAME

---

If you find this project useful, consider giving it a ⭐ on GitHub!