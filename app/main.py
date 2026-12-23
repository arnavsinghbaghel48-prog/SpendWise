from fastapi import FastAPI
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
