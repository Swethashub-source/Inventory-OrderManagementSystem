from collections import defaultdict
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.db.session import get_db
from app.models import Customer, Order, OrderItem, Product
from app.schemas import OrderCreate, OrderRead


router = APIRouter()


def _normalize_order_items(items):
    normalized: dict[int, int] = defaultdict(int)
    for item in items:
        normalized[item.product_id] += item.quantity
    return normalized


@router.post("", response_model=OrderRead, status_code=status.HTTP_201_CREATED)
def create_order(payload: OrderCreate, db: Session = Depends(get_db)):
    customer = db.get(Customer, payload.customer_id)
    if not customer:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found")

    normalized_items = _normalize_order_items(payload.items)
    product_ids = list(normalized_items)
    products = db.scalars(select(Product).where(Product.id.in_(product_ids)).with_for_update()).all()

    products_by_id = {product.id: product for product in products}
    missing_ids = [product_id for product_id in product_ids if product_id not in products_by_id]
    if missing_ids:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Products not found: {missing_ids}")

    for product_id, ordered_quantity in normalized_items.items():
        product = products_by_id[product_id]
        if product.quantity < ordered_quantity:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Insufficient stock for product {product.name}",
            )

    order = Order(
        customer_id=customer.id,
        customer_name=customer.full_name,
        customer_email=customer.email,
        total_amount=Decimal("0.00"),
        status="completed",
    )

    total_amount = Decimal("0.00")
    for product_id, ordered_quantity in normalized_items.items():
        product = products_by_id[product_id]
        line_total = Decimal(product.price) * ordered_quantity
        total_amount += line_total
        product.quantity -= ordered_quantity
        order.items.append(
            OrderItem(
                product_id=product.id,
                product_name=product.name,
                sku=product.sku,
                unit_price=product.price,
                quantity=ordered_quantity,
                line_total=line_total,
            )
        )

    order.total_amount = total_amount
    db.add(order)
    db.commit()
    db.refresh(order)
    order = db.scalar(select(Order).options(selectinload(Order.items)).where(Order.id == order.id))
    return order


@router.get("", response_model=list[OrderRead])
def list_orders(db: Session = Depends(get_db)):
    query = select(Order).options(selectinload(Order.items)).order_by(Order.created_at.desc(), Order.id.desc())
    return db.scalars(query).all()


@router.get("/{order_id}", response_model=OrderRead)
def get_order(order_id: int, db: Session = Depends(get_db)):
    order = db.scalar(select(Order).options(selectinload(Order.items)).where(Order.id == order_id))
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")
    return order


@router.delete("/{order_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_order(order_id: int, db: Session = Depends(get_db)):
    order = db.scalar(select(Order).options(selectinload(Order.items)).where(Order.id == order_id).with_for_update())
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")

    product_ids = [item.product_id for item in order.items if item.product_id is not None]
    if product_ids:
        products = db.scalars(select(Product).where(Product.id.in_(product_ids)).with_for_update()).all()
        products_by_id = {product.id: product for product in products}
        for item in order.items:
            if item.product_id and item.product_id in products_by_id:
                products_by_id[item.product_id].quantity += item.quantity

    db.delete(order)
    db.commit()
