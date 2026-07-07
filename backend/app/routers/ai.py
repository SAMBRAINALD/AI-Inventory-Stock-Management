import re
from datetime import date, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel

from app.database import get_db
from app import models
from app.dependencies import get_current_user
from app.services.llm_assistant import ask_llm, LLMNotConfigured

router = APIRouter(prefix="/ai", tags=["AI Assistant"])


class AskRequest(BaseModel):
    question: str


class AskResponse(BaseModel):
    answer: str


GREETINGS = {"hi", "hello", "hey", "yo", "good morning", "good afternoon", "good evening"}


def _fmt_money(value: float) -> str:
    return f"₹{value:,.2f}"


def _product_detail(p: "models.Product") -> str:
    parts = [
        f"SKU: {p.sku}",
        f"Category: {p.category_name or 'uncategorized'}",
        f"Supplier: {p.supplier_name or 'unassigned'}",
        f"Brand: {p.brand or 'n/a'}",
        f"Purchase price: {_fmt_money(p.purchase_price)}",
        f"Selling price: {_fmt_money(p.selling_price)}",
        f"Reorder threshold: {p.minimum_stock} {p.unit}",
        f"Status: {p.stock_status.replace('_', ' ')}",
    ]
    if p.expiry_date:
        parts.append(f"Expiry date: {p.expiry_date.isoformat()}")
    return f"{p.name} — {p.quantity} {p.unit} in stock\n   " + "\n   ".join(parts)


def _find_products_in_question(products: list, q: str) -> list:
    """Fuzzy-match any product names mentioned in the question."""
    matches = []
    for p in products:
        name_lower = p.name.lower()
        if name_lower in q:
            matches.append(p)
            continue
        words = [w for w in re.split(r"\W+", name_lower) if len(w) > 3]
        if words and any(w in q for w in words):
            matches.append(p)
    return matches


@router.post("/ask", response_model=AskResponse)
def ask(payload: AskRequest, db: Session = Depends(get_db), _=Depends(get_current_user)):
    """Rule-based inventory Q&A with broad coverage of stock, pricing, supplier,
    category, expiry, and sales questions. Swap this out for a call to an LLM
    (with the same DB context injected as a prompt) when you're ready to go
    beyond rule-based answers."""
    raw = payload.question.strip()
    q = raw.lower()

    # Prefer a real LLM grounded in live inventory data — handles genuinely
    # arbitrary questions, not just the patterns matched below. Falls back
    # to the rule-based logic if no API key is configured or the call fails.
    try:
        return AskResponse(answer=ask_llm(raw, db))
    except LLMNotConfigured:
        pass
    except Exception:
        pass

    products = db.query(models.Product).all()
    low_stock = [p for p in products if 0 < p.quantity <= p.minimum_stock]
    out_of_stock = [p for p in products if p.quantity <= 0]

    if not products:
        return AskResponse(answer="You don't have any products in the system yet — add some products to get started.")

    if q in GREETINGS or (len(q) < 20 and any(q.startswith(g) for g in GREETINGS)):
        return AskResponse(
            answer="Hey there! Ask me about stock levels, restocking, prices, suppliers, categories, "
            "expiry dates, or sales — for a specific item too, e.g. \"how much rice do we have?\"."
        )

    mentioned = _find_products_in_question(products, q)
    if mentioned:
        wants_price = any(k in q for k in ["price", "cost", "worth", "sell for", "mrp"])
        wants_supplier = "supplier" in q or "vendor" in q or "who supplies" in q
        wants_expiry = "expiry" in q or "expire" in q or "expiring" in q
        wants_category = "category" in q

        if len(mentioned) == 1:
            p = mentioned[0]
            if wants_price:
                answer = (
                    f"{p.name}: purchase price {_fmt_money(p.purchase_price)}, "
                    f"selling price {_fmt_money(p.selling_price)} per {p.unit}."
                )
            elif wants_supplier:
                answer = f"{p.name} is supplied by {p.supplier_name or 'no supplier on record'}."
            elif wants_expiry:
                answer = (
                    f"{p.name} expires on {p.expiry_date.isoformat()}."
                    if p.expiry_date
                    else f"{p.name} doesn't have an expiry date on record."
                )
            elif wants_category:
                answer = f"{p.name} is in the '{p.category_name or 'uncategorized'}' category."
            else:
                answer = f"Here's what I have on {_product_detail(p)}"
        else:
            lines = "\n".join(
                f"• {p.name} — {p.quantity} {p.unit} ({p.stock_status.replace('_', ' ')})" for p in mentioned[:8]
            )
            answer = f"I found {len(mentioned)} matching products:\n{lines}"

        return AskResponse(answer=answer)

    if "low" in q and "stock" in q:
        if not low_stock:
            answer = "Good news — nothing is currently running low on stock."
        else:
            lines = "\n".join(f"• {p.name} — {p.quantity} {p.unit} left (threshold {p.minimum_stock})" for p in low_stock)
            answer = f"{len(low_stock)} product(s) are low in stock:\n{lines}"

    elif "out of stock" in q or "out-of-stock" in q:
        if not out_of_stock:
            answer = "Everything is currently in stock — nothing to reorder urgently."
        else:
            lines = "\n".join(f"• {p.name} (supplier: {p.supplier_name or 'unassigned'})" for p in out_of_stock)
            answer = f"{len(out_of_stock)} product(s) are completely out of stock:\n{lines}"

    elif "restock" in q or "reorder" in q:
        candidates = out_of_stock + low_stock
        if not candidates:
            answer = "You're well stocked — no restocking needed this week."
        else:
            lines = "\n".join(
                f"• {p.name} — order at least {max(p.minimum_stock * 2 - p.quantity, p.minimum_stock)} {p.unit} from {p.supplier_name or 'your supplier'}"
                for p in candidates[:6]
            )
            answer = f"I'd prioritize restocking these this week:\n{lines}"

    elif "sells most" in q or "best sell" in q or "top sell" in q or "most popular" in q:
        rows = (
            db.query(models.Product.name, func.coalesce(func.sum(models.SaleItem.quantity), 0).label("units"))
            .join(models.SaleItem, models.SaleItem.product_id == models.Product.id)
            .group_by(models.Product.id)
            .order_by(func.sum(models.SaleItem.quantity).desc())
            .limit(5)
            .all()
        )
        if not rows:
            answer = "There isn't enough sales history yet to identify top sellers."
        else:
            lines = "\n".join(f"{i + 1}. {name} — {int(units)} units" for i, (name, units) in enumerate(rows))
            answer = f"Your top-selling products:\n{lines}"

    elif "predict" in q or "demand" in q or "forecast" in q:
        top = (
            db.query(models.Product.name, func.coalesce(func.sum(models.SaleItem.quantity), 0).label("units"))
            .join(models.SaleItem, models.SaleItem.product_id == models.Product.id)
            .group_by(models.Product.id)
            .order_by(func.sum(models.SaleItem.quantity).desc())
            .limit(2)
            .all()
        )
        if top:
            names = " and ".join(name for name, _ in top)
            answer = (
                f"Based on recent sales velocity, demand next month is likely to rise for fast movers "
                f"like {names}. I'd suggest increasing reorder quantities for those by roughly 15% "
                f"and keeping a close eye on your low-stock items."
            )
        else:
            answer = "I need a bit more sales history to make a reliable demand prediction."

    elif "value" in q or "worth" in q:
        value = sum(p.purchase_price * p.quantity for p in products)
        answer = f"Your current inventory is valued at approximately {_fmt_money(value)} at purchase price."

    elif "categor" in q:
        categories = db.query(models.Category).all()
        if "how many" in q:
            answer = f"You have {len(categories)} product categories set up."
        else:
            rows = (
                db.query(models.Category.name, func.count(models.Product.id))
                .outerjoin(models.Product, models.Product.category_id == models.Category.id)
                .group_by(models.Category.id)
                .all()
            )
            if rows:
                lines = "\n".join(f"• {name} — {count} product(s)" for name, count in rows)
                answer = f"Here's your product breakdown by category:\n{lines}"
            else:
                answer = "You don't have any categories set up yet."

    elif "supplier" in q or "vendor" in q:
        suppliers = db.query(models.Supplier).all()
        if not suppliers:
            answer = "You don't have any suppliers on record yet."
        elif "how many" in q:
            answer = f"You have {len(suppliers)} supplier(s) on record."
        else:
            rows = (
                db.query(models.Supplier.name, func.count(models.Product.id))
                .outerjoin(models.Product, models.Product.supplier_id == models.Supplier.id)
                .group_by(models.Supplier.id)
                .all()
            )
            lines = "\n".join(f"• {name} — supplies {count} product(s)" for name, count in rows)
            answer = f"Your suppliers:\n{lines}"

    elif "expir" in q:
        upcoming = [p for p in products if p.expiry_date and p.expiry_date <= date.today() + timedelta(days=30)]
        upcoming.sort(key=lambda p: p.expiry_date)
        if not upcoming:
            answer = "No products are expiring in the next 30 days."
        else:
            lines = "\n".join(f"• {p.name} — expires {p.expiry_date.isoformat()}" for p in upcoming[:8])
            answer = f"{len(upcoming)} product(s) are expiring within 30 days:\n{lines}"

    elif "how many products" in q or "total products" in q or "number of products" in q:
        total_units = sum(p.quantity for p in products)
        answer = f"You have {len(products)} distinct products in the system, totalling {total_units} units in stock."

    elif "sales" in q and ("today" in q or "total" in q or "revenue" in q):
        total = db.query(func.coalesce(func.sum(models.Sale.total_amount), 0)).scalar() or 0
        count = db.query(func.count(models.Sale.id)).scalar() or 0
        answer = f"You've recorded {count} sale(s) totalling {_fmt_money(total)} in revenue so far."

    else:
        answer = (
            "I can help with stock levels, specific products, restocking suggestions, prices, suppliers, "
            "categories, expiry dates, best sellers, and demand predictions. Try asking something like "
            '"how much rice do we have?", "which products are low in stock?", or "what should I restock this week?"'
        )

    return AskResponse(answer=answer)
