# SpendWise 💰

**SpendWise** is a personal expense-tracking application built using FastAPI, SQLAlchemy, and PostgreSQL.

It helps users manage their income and expenses, organize transactions, and monitor their monthly financial activity through a simple dashboard.

## ✨ Features

### Authentication
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Protected API endpoints.

### Transaction Management
- Create, view, update, and delete transactions.
- Categorize income and expenses.
- Filter transactions by category and transaction type.
- Filter transactions by date range.
- Pagination support.
- User-specific transaction access.

### Dashboard
- Monthly income and expense summaries.
- Balance calculation.
- Monthly transaction overview.
- Month and year selection.
- Dynamic dashboard updates.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| FastAPI | REST API development |
| SQLAlchemy | ORM and database operations |
| PostgreSQL | Relational database |
| Pydantic | Data validation |
| JWT | Authentication |
| bcrypt | Password hashing |
| HTML | Frontend structure |
| CSS | Frontend styling |
| JavaScript | Frontend functionality |

## 📁 Project Structure

```text
SpendWise/
│
├── app/
│   ├── core/
│   │   ├── config.py
│   │   ├── dependencies.py
│   │   └── security.py
│   │
│   ├── frontend/
│   │   ├── css/
│   │   ├── js/
│   │   ├── dashboard.html
│   │   ├── index.html
│   │   ├── login.html
│   │   ├── signup.html
│   │   └── transactions.html
│   │
│   ├── models/
│   │   ├── transaction.py
│   │   ├── user.py
│   │   └── __init__.py
│   │
│   ├── routers/
│   │   ├── auth.py
│   │   └── transaction.py
│   │
│   ├── schemas/
│   │   ├── transaction.py
│   │   ├── user.py
│   │   └── __init__.py
│   │
│   ├── create_tables.py
│   ├── database.py
│   └── main.py
│
├── test_db.py
├── .gitignore
└── README.md
```

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

- Python
- PostgreSQL
- Git

### 1. Clone the repository

```bash
git clone https://github.com/arnavsinghbaghel48-prog/SpendWise.git
```

### 2. Navigate to the project

```bash
cd SpendWise
```

### 3. Create a virtual environment

```bash
python -m venv venv
```

Activate it on Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

### 4. Install dependencies

Install the packages used by the project:

```bash
pip install fastapi uvicorn sqlalchemy psycopg python-dotenv pydantic python-jose passlib[bcrypt] python-multipart
```

### 5. Configure environment variables

Create a `.env` file in the project root.

Add your PostgreSQL connection string:

```env
DATABASE_URL=postgresql+psycopg://username:password@localhost:5432/spendwise
```

Replace the username, password, and database name with your own PostgreSQL credentials.

**Never commit your `.env` file or expose your secret credentials.**

### 6. Create database tables

```bash
python -m app.create_tables
```

### 7. Start the backend server

```bash
python -m uvicorn app.main:app --reload
```

The backend will run at:

`http://127.0.0.1:8000`

### 8. Start the frontend

Open another terminal from the project root and run:

```bash
python -m http.server 5500 --directory app/frontend
```

Open the frontend at:

`http://127.0.0.1:5500`

### 9. Explore the API

FastAPI provides interactive API documentation through Swagger UI.

Visit:

`http://127.0.0.1:8000/docs`

## 🔐 Security

- Passwords are hashed before being stored.
- JWT tokens are used to authenticate users.
- Protected endpoints require valid authentication.
- Users can access only their own transactions.
- Environment variables are used for database configuration.

## 🎯 Learning Objectives

This project was developed to gain practical experience with:

- REST API development using FastAPI.
- Object Relational Mapping (ORM) using SQLAlchemy.
- PostgreSQL database integration.
- Authentication and authorization.
- JWT implementation.
- Password hashing.
- Pydantic validation.
- Backend and frontend integration.
- Git and GitHub.

## 🔮 Future Improvements

- Budget management.
- Expense visualization and charts.
- Export transactions to CSV.
- Improved financial insights.

## 👨‍💻 Author

Developed as a personal learning project to explore backend development and full-stack application integration.

---

**SpendWise — Take control of your spending.**