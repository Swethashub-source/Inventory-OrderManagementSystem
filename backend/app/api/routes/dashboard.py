from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.session import get_db
from app.models import Customer, Order, Product
from app.schemas import DashboardSummary


router = APIRouter()


@router.get("/summary", response_model=DashboardSummary)
def get_summary(threshold: int | None = Query(default=None, ge=0), db: Session = Depends(get_db)):
    stock_threshold = settings.low_stock_threshold if threshold is None else threshold

    total_products = db.scalar(select(func.count()).select_from(Product)) or 0
    total_customers = db.scalar(select(func.count()).select_from(Customer)) or 0
    total_orders = db.scalar(select(func.count()).select_from(Order)) or 0
    low_stock_products = db.scalars(
        select(Product).where(Product.quantity <= stock_threshold).order_by(Product.quantity.asc(), Product.name.asc())
    ).all()

    return DashboardSummary(
        total_products=total_products,
        total_customers=total_customers,
        total_orders=total_orders,
        low_stock_threshold=stock_threshold,
        low_stock_products=low_stock_products,
    )
