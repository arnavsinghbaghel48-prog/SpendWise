from datetime import date,datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field, model_validator


class TransactionCreate(BaseModel):
    title: str
    description: str | None = None
    amount: Decimal = Field(gt=0)
    category: str
    transaction_type: Literal["income", "expense"]
    transaction_date: date


class TransactionResponse(BaseModel):
    id: int
    title: str
    description: str | None
    amount: Decimal
    category: str
    transaction_type: Literal["income", "expense"]
    transaction_date: date
    created_at: datetime

    model_config = {
        "from_attributes": True
    }


class TransactionUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    amount: Decimal | None = Field(default=None, gt=0)
    category: str | None = None
    transaction_type: Literal["income", "expense"] | None = None
    transaction_date: date | None = None

    @model_validator(mode="after")
    def validate_non_nullable_fields(self):
        non_nullable_fields = [
            "title",
            "amount",
            "category",
            "transaction_type",
            "transaction_date"
        ]

        for field in non_nullable_fields:
            if field in self.model_fields_set and getattr(self, field) is None:
                raise ValueError(f"{field} cannot be null")

        return self
    
class TransactionSummary(BaseModel):
    month: int
    year: int
    total_income: Decimal
    total_expense: Decimal
    monthly_savings: Decimal
    category_expenses: list[CategoryExpense]

class CategoryExpense(BaseModel):
    category: str
    total: Decimal