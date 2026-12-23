from fastapi import FastAPI
from app.routers import auth

app=FastAPI()
from app.routers import transaction
app.include_router(
    transaction.router,
    prefix="/transactions",
    tags=["Transactions"]
)

@app.get("/")
def home():
    return {"message":"welcome to spendwise"}

app.include_router(auth.router,
                 prefix="/api/auth",
                   tags=["Authentication"])
