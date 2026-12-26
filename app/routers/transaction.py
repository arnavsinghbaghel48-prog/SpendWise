from fastapi import APIRouter, Depends,HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.transaction import Transaction
from app.schemas.transaction import TransactionCreate, TransactionResponse,TransactionUpdate
from app.core.dependencies import get_current_user
from app.models.user import User

router = APIRouter()

@router.get("/",response_model=list[TransactionResponse])
def get_transactions(db:session=Depends(get_db),
                     current_user:User=Depends(get_current_user)
                     ):
                 transactions=db.query(Transaction).filter(
                         Transaction.user_id==current_user.id).all()
                 return transactions     

@router.get("/{transaction_id}",response_model=TransactionResponse)
def get_transaction(transaction_id: int,
                    db:Session=Depends(get_db),
                    current_user:User=Depends(get_current_user)
                    ):
                    transaction=db.query(Transaction).filter(
                            Transaction.id==transaction_id,
                            Transaction.user_id==current_user.id
                    ).first()

                    if transaction is None:
                            raise HTTPException(
                                    status_code=404,
                                    detail="Transaction not found "
                            )

                    return transaction

@router.post("/", response_model=TransactionResponse, status_code=201)
def create_transaction(
    transaction_data: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
    ):
    new_transaction = Transaction(
    title=transaction_data.title,
    description=transaction_data.description,
    amount=transaction_data.amount,
    category=transaction_data.category,
    transaction_type=transaction_data.transaction_type,
    transaction_date=transaction_data.transaction_date,
    user_id=current_user.id
)
    db.add(new_transaction)
    db.commit()
    db.refresh(new_transaction)
    return new_transaction

@router.patch("/{transaction_id}", response_model=TransactionResponse)
def update_transaction(
    transaction_id: int,
    transaction_data: TransactionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Find transaction and verify ownership
    transaction = db.query(Transaction).filter(
        Transaction.id == transaction_id,
        Transaction.user_id == current_user.id
    ).first()

    # Check whether transaction exists
    if transaction is None:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found"
        )

    # Get only the fields provided by the user
    update_data = transaction_data.model_dump(exclude_unset=True)

    # Update the transaction attributes
    for key, value in update_data.items():
        setattr(transaction, key, value)

    # Save changes
    db.commit()
    db.refresh(transaction)

    return transaction

@router.delete("/{transaction_id}")
def delete_transaction(
        transaction_id:int,
        db:Session=Depends(get_db),
        current_user:User=Depends(get_current_user)
):
        transaction=db.query(Transaction).filter(
                Transaction.id==transaction_id,
                Transaction.user_id==current_user.id
        ).first()

        if transaction is None:
                raise HTTPException(
                        status_code=404,
                        detail="transaction not found"
                )
        db.delete(transaction)
        db.commit()
        

        return {"message": "Transaction deleted successfully"}