from fastapi import FastAPI
from app.routers import auth, transaction

app = FastAPI()


@app.get("/")
def home():
    return {"message": "welcome to spendwise"}


app.include_router(
    auth.router,
    prefix="/api/auth",
    tags=["Authentication"]
)

app.include_router(
    transaction.router,
    prefix="/api/transactions",
    tags=["Transactions"]
)