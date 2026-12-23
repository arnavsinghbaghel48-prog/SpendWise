from fastapi import APIRouter

router = APIRouter()

@router.get("/")
def get_transactions():
    return {"message": "All transactions"}

@router.get("/{transaction_id}")
def get_transaction(transaction_id: int):
    return {"transaction_id": transaction_id}