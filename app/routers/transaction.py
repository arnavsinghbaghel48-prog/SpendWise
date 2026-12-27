from fastapi import APIRouter, Depends,HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.transaction import Transaction
from app.schemas.transaction import TransactionCreate, TransactionResponse,TransactionUpdate
from app.core.dependencies import get_current_user
from app.models.user import User
from decimal import Decimal
from app.schemas.transaction import TransactionSummary
from typing import Literal
from fastapi import Query
from datetime import date
from app.schemas.transaction import CategoryExpense


router = APIRouter()

@router.get("/summary", response_model=TransactionSummary)
def get_transaction_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    month: int | None = Query(default=None, ge=1, le=12),
    year: int | None = Query(default=None, ge=2000, le=2100)
):
    today = date.today()

    if month is None:
      month = today.month

    if year is None:
      year = today.year

    start_month=date(year,month,1)
    if month==12:
      next_month=date(year+1,1,1)

    else:
         next_month=date(year,month+1,1)

    
    total_income = db.query(
        func.sum(Transaction.amount)
    ).filter(
        Transaction.user_id == current_user.id,
        Transaction.transaction_type == "income",
        Transaction.transaction_date>=start_month,
        Transaction.transaction_date<next_month
    ).scalar()

    total_expense = db.query(
        func.sum(Transaction.amount)
    ).filter(
        Transaction.user_id == current_user.id,
        Transaction.transaction_type == "expense",
        Transaction.transaction_date >= start_month,
        Transaction.transaction_date < next_month
    ).scalar()

    total_income = total_income if total_income is not None else Decimal("0")
    total_expense = total_expense if total_expense is not None else Decimal("0")

    monthly_savings = total_income - total_expense

    category_expenses=db.query(Transaction.category,
                               func.sum(Transaction.amount).label("total")
                               ).filter(
                                    Transaction.user_id==current_user.id,
                                    Transaction.transaction_type=="expense",
                                    Transaction.transaction_date >= start_month,
                                    Transaction.transaction_date < next_month
                               ).group_by(
                                    Transaction.category
                               ).all()

    category_expenses = [
    {
        "category": row[0],
        "total": row[1]
    }
    for row in category_expenses
    ]
    '''  category_expenses = [
    CategoryExpense(
        category=row[0],
        total=row[1]
    )
    for row in category_expenses
] '''

    return {
        "total_income": total_income,
        "total_expense": total_expense,
        "monthly_savings": monthly_savings,
        "category_expenses":category_expenses,
        "month": month,
        "year": year
    }



@router.get("/", response_model=list[TransactionResponse])
def get_transactions(
    transaction_type: Literal["income", "expense"] | None = None,
    category: str | None = Query(default=None, description="Filter by category"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    skip:int= Query(default=0,ge=0),
    limit:int=Query(default=10,gt=0,le=100),
    start_date: date | None = None,
    end_date: date | None = None
):
    query = db.query(Transaction).filter(
        Transaction.user_id == current_user.id
    )

    if transaction_type is not None:
        query = query.filter(
            Transaction.transaction_type == transaction_type
        )

    if category is not None:
       query = query.filter(
    func.lower(Transaction.category) == category.lower()
              ) 

    if start_date is not None and end_date is not None:
      if start_date > end_date:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Start date cannot be later than end date"
        )

    if start_date is not None:
        query = query.filter(
        Transaction.transaction_date >= start_date
    )

    if end_date is not None:
        query = query.filter(
        Transaction.transaction_date <= end_date
    )

    query = query.order_by(
    Transaction.created_at.desc(),
    Transaction.id.desc()
)
    

    transactions = query.offset(skip).limit(limit).all()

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


