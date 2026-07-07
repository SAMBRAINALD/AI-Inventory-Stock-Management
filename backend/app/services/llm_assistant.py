"""
LLM-backed inventory assistant.

Builds a compact but complete snapshot of the shop's live inventory data and
sends it to Claude as context, so the assistant can answer *any* free-form
question about stock — not just the handful of patterns the rule-based
fallback recognizes.

Requires ANTHROPIC_API_KEY to be set (see .env.example). If it isn't set, or
the call fails for any reason, callers should fall back to the rule-based
assistant in app/routers/ai.py.
"""

from datetime import date, timedelta
from functools import lru_cache

from sqlalchemy import func
from sqlalchemy.orm import Session

from app import models
from app.config import settings

MODEL = "claude-sonnet-5"
MAX_PRODUCTS_IN_CONTEXT = 400  # keep prompts fast even for large catalogs


class LLMNotConfigured(Exception):
    """Raised when no Anthropic API key is available."""


@lru_cache(maxsize=1)
def _client():
    if not settings.anthropic_api_key:
        raise LLMNotConfigured()
    import anthropic  # imported lazily so the package is optional at runtime

    return anthropic.Anthropic(api_key=settings.anthropic_api_key)


def _fmt_money(value: float) -> str:
    return f"₹{value:,.2f}"


def build_inventory_context(db: Session) -> str:
    """Summarize the entire shop — products, stock health, suppliers,
    categories, recent sales, and upcoming expiries — as plain text Claude
    can reason over directly."""

    products = db.query(models.Product).order_by(models.Product.name).all()
    today = date.today()

    lines: list[str] = []

    lines.append(f"Today's date: {today.isoformat()}")
    lines.append(f"Total distinct products: {len(products)}")
    lines.append(f"Total units in stock: {sum(p.quantity for p in products)}")
    lines.append(
        f"Total inventory value (at purchase price): {_fmt_money(sum(p.purchase_price * p.quantity for p in products))}"
    )

    lines.append("\n## Products (name | SKU | barcode | category | supplier | brand | qty unit | status | "
                  "min/max threshold | purchase price | selling price | expiry | mfg date)")
    for p in products[:MAX_PRODUCTS_IN_CONTEXT]:
        lines.append(
            "- "
            f"{p.name} | {p.sku} | {p.barcode or '-'} | {p.category_name or 'uncategorized'} | "
            f"{p.supplier_name or 'unassigned'} | {p.brand or '-'} | {p.quantity} {p.unit} | "
            f"{p.stock_status.replace('_', ' ')} | {p.minimum_stock}/{p.maximum_stock} | "
            f"{_fmt_money(p.purchase_price)} | {_fmt_money(p.selling_price)} | "
            f"{p.expiry_date.isoformat() if p.expiry_date else '-'} | "
            f"{p.manufacturing_date.isoformat() if p.manufacturing_date else '-'}"
        )
    if len(products) > MAX_PRODUCTS_IN_CONTEXT:
        lines.append(f"...and {len(products) - MAX_PRODUCTS_IN_CONTEXT} more products not shown here.")

    low_stock = [p for p in products if 0 < p.quantity <= p.minimum_stock]
    out_of_stock = [p for p in products if p.quantity <= 0]
    expiring = sorted(
        (p for p in products if p.expiry_date and p.expiry_date <= today + timedelta(days=30)),
        key=lambda p: p.expiry_date,
    )

    lines.append(f"\n## Low stock ({len(low_stock)}): " + (", ".join(p.name for p in low_stock) or "none"))
    lines.append(f"## Out of stock ({len(out_of_stock)}): " + (", ".join(p.name for p in out_of_stock) or "none"))
    lines.append(
        f"## Expiring within 30 days ({len(expiring)}): "
        + (", ".join(f"{p.name} ({p.expiry_date.isoformat()})" for p in expiring) or "none")
    )

    categories = db.query(models.Category).all()
    lines.append(f"\n## Categories ({len(categories)}): " + (", ".join(c.name for c in categories) or "none"))

    suppliers = db.query(models.Supplier).all()
    lines.append(f"## Suppliers ({len(suppliers)}): " + (", ".join(s.name for s in suppliers) or "none"))

    top_sellers = (
        db.query(models.Product.name, func.coalesce(func.sum(models.SaleItem.quantity), 0).label("units"))
        .join(models.SaleItem, models.SaleItem.product_id == models.Product.id)
        .group_by(models.Product.id)
        .order_by(func.sum(models.SaleItem.quantity).desc())
        .limit(10)
        .all()
    )
    if top_sellers:
        lines.append(
            "\n## Top sellers by units sold: "
            + ", ".join(f"{name} ({int(units)} units)" for name, units in top_sellers)
        )

    total_sales = db.query(func.coalesce(func.sum(models.Sale.total_amount), 0)).scalar() or 0
    sale_count = db.query(func.count(models.Sale.id)).scalar() or 0
    lines.append(f"\n## Sales history: {sale_count} sale(s) recorded, totalling {_fmt_money(total_sales)} revenue.")

    return "\n".join(lines)


SYSTEM_PROMPT = """You are the AI Assistant embedded in a small shop's inventory management app. \
You answer the shop owner's questions about their stock using ONLY the inventory data provided below — \
never invent products, quantities, prices, or suppliers that aren't in the data.

Guidelines:
- Answer directly and concisely, like a knowledgeable shop manager would — 1 short paragraph or a \
short bullet list, not a long report.
- Give concrete numbers, product names, and units whenever they're relevant.
- If asked about something not covered by the data (e.g. a product that doesn't exist), say so plainly \
rather than guessing.
- You can do simple math over the data (totals, comparisons, differences, percentages) yourself.
- Don't mention that you were given a "context" or "data dump" — just answer naturally, as if you already \
know the shop's inventory.
- Keep formatting simple: plain text and "•" bullets only, no markdown headers or tables.

Here is the shop's current inventory data:

{context}
"""


def ask_llm(question: str, db: Session, history: list[dict] | None = None) -> str:
    """Ask Claude the question, grounded in a fresh snapshot of the inventory.

    Raises LLMNotConfigured if no API key is set; raises the underlying
    anthropic exception on API errors so callers can fall back gracefully.
    """
    client = _client()  # raises LLMNotConfigured if unset
    context = build_inventory_context(db)

    messages = list(history or [])
    messages.append({"role": "user", "content": question})

    response = client.messages.create(
        model=MODEL,
        max_tokens=700,
        system=SYSTEM_PROMPT.format(context=context),
        messages=messages,
    )

    text_parts = [block.text for block in response.content if getattr(block, "type", None) == "text"]
    return "\n".join(text_parts).strip() or "I couldn't come up with an answer to that — could you rephrase?"
