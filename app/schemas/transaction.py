from datetime import date,datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, Field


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