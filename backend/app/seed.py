"""Populates the database with demo data (categories, suppliers, products, and
a demo login) so the app has something to show immediately after setup.
Safe to run multiple times — it skips seeding if products already exist.
"""
from datetime import datetime

from app.database import SessionLocal, Base, engine
from app import models
from app.security import hash_password


def run():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.query(models.Product).count() > 0:
            print("Database already has data — skipping seed.")
            return

        # Demo user (admin) — email: demo@stockwise.ai / password: demo1234
        demo_user = db.query(models.User).filter(models.User.email == "demo@stockwise.ai").first()
        if not demo_user:
            demo_user = models.User(
                name="Priya Sharma",
                email="demo@stockwise.ai",
                hashed_password=hash_password("demo1234"),
                role=models.RoleEnum.admin,
                shop_name="Priya General Store",
                shop_type=models.ShopTypeEnum.grocery,
            )
            db.add(demo_user)
            db.flush()

        categories = [
            "Grains & Staples", "Vegetables", "Dairy", "Medicines",
            "Electronics", "Bakery", "Hardware Tools", "Mobile Accessories", "Beverages",
        ]
        category_objs = {}
        for name in categories:
            cat = models.Category(name=name)
            db.add(cat)
            db.flush()
            category_objs[name] = cat

        suppliers_data = [
            ("Ramesh Traders", "Ramesh Wholesale Pvt Ltd", "+91 98765 43210", "ramesh.traders@example.com", "12 Market Road, Ambattur, Chennai"),
            ("GreenLeaf Farms", "GreenLeaf Agro Supplies", "+91 90000 11223", "orders@greenleaf.example.com", "Koyambedu Wholesale Market, Chennai"),
            ("MediCare Distributors", "MediCare Pharma Distribution", "+91 98111 22334", "supply@medicare.example.com", "Anna Nagar, Chennai"),
            ("TechHub Electronics", "TechHub Distribution", "+91 99887 76655", "sales@techhub.example.com", "Ritchie Street, Chennai"),
            ("Golden Crust Bakers Supply", "Golden Crust Ingredients", "+91 97654 32109", "hello@goldencrust.example.com", "Perambur High Road, Chennai"),
            ("BuildRight Hardware Co.", "BuildRight Industrial Supplies", "+91 96543 21098", "contact@buildright.example.com", "Erukkancheri, Chennai"),
        ]
        supplier_objs = {}
        for name, company, phone, email, address in suppliers_data:
            sup = models.Supplier(name=name, company=company, phone=phone, email=email, address=address)
            db.add(sup)
            db.flush()
            supplier_objs[name] = sup

        products_data = [
            ("Basmati Rice 5kg", "GRN-0001", "Grains & Staples", "Ramesh Traders", 320, 420, 84, 20, "bag"),
            ("Toor Dal 1kg", "GRN-0002", "Grains & Staples", "Ramesh Traders", 95, 130, 12, 15, "pkt"),
            ("Sunflower Oil 1L", "GRN-0003", "Grains & Staples", "Ramesh Traders", 118, 155, 0, 10, "bottle"),
            ("Fresh Tomato", "VEG-0001", "Vegetables", "GreenLeaf Farms", 18, 30, 45, 10, "kg"),
            ("Onion", "VEG-0002", "Vegetables", "GreenLeaf Farms", 22, 34, 6, 10, "kg"),
            ("Potato", "VEG-0003", "Vegetables", "GreenLeaf Farms", 15, 24, 60, 15, "kg"),
            ("Toned Milk 500ml", "DRY-0001", "Dairy", "Ramesh Traders", 22, 27, 90, 30, "packet"),
            ("Paneer 200g", "DRY-0002", "Dairy", "Ramesh Traders", 60, 85, 8, 10, "pack"),
            ("Paracetamol 500mg", "MED-0001", "Medicines", "MediCare Distributors", 8, 15, 240, 50, "strip"),
            ("ORS Sachet", "MED-0002", "Medicines", "MediCare Distributors", 6, 12, 18, 20, "sachet"),
            ("Amoxicillin 250mg", "MED-0003", "Medicines", "MediCare Distributors", 25, 45, 0, 15, "strip"),
            ("Digital Thermometer", "MED-0004", "Medicines", "MediCare Distributors", 90, 150, 22, 10, "pcs"),
            ("USB-C Charger 20W", "ELE-0001", "Electronics", "TechHub Electronics", 320, 499, 34, 10, "pcs"),
            ("Bluetooth Earbuds", "ELE-0002", "Electronics", "TechHub Electronics", 850, 1299, 4, 8, "pcs"),
            ("LED Bulb 9W", "ELE-0003", "Electronics", "TechHub Electronics", 60, 99, 150, 30, "pcs"),
            ("Whole Wheat Bread", "BAK-0001", "Bakery", "Golden Crust Bakers Supply", 28, 45, 26, 15, "loaf"),
            ("Chocolate Muffin", "BAK-0002", "Bakery", "Golden Crust Bakers Supply", 14, 25, 3, 10, "pcs"),
            ("Butter Croissant", "BAK-0003", "Bakery", "Golden Crust Bakers Supply", 20, 38, 0, 12, "pcs"),
            ("Claw Hammer 500g", "HRD-0001", "Hardware Tools", "BuildRight Hardware Co.", 180, 260, 40, 10, "pcs"),
            ("PVC Pipe 1inch (3m)", "HRD-0002", "Hardware Tools", "BuildRight Hardware Co.", 120, 175, 9, 12, "pcs"),
            ("Screwdriver Set", "HRD-0003", "Hardware Tools", "BuildRight Hardware Co.", 210, 340, 17, 8, "set"),
            ("Phone Tempered Glass", "MOB-0001", "Mobile Accessories", "TechHub Electronics", 30, 99, 120, 30, "pcs"),
            ("Mobile Back Cover", "MOB-0002", "Mobile Accessories", "TechHub Electronics", 45, 149, 5, 15, "pcs"),
            ("Type-C Data Cable", "MOB-0003", "Mobile Accessories", "TechHub Electronics", 55, 129, 65, 20, "pcs"),
        ]

        product_objs = {}
        for name, sku, cat_name, sup_name, cost, price, qty, min_stock, unit in products_data:
            product = models.Product(
                name=name,
                sku=sku,
                category_id=category_objs[cat_name].id,
                supplier_id=supplier_objs[sup_name].id,
                purchase_price=cost,
                selling_price=price,
                quantity=qty,
                minimum_stock=min_stock,
                maximum_stock=min_stock * 10,
                unit=unit,
            )
            db.add(product)
            db.flush()
            product_objs[sku] = product

            # Seed one initial stock movement per product for a non-empty history/activity feed
            db.add(models.StockMovement(
                product_id=product.id,
                type=models.TransactionTypeEnum.incoming,
                quantity=qty,
                notes="Initial stock",
                created_by=demo_user.id,
                created_at=datetime.utcnow(),
            ))

        # A handful of demo sales so the Sales report and top-selling chart aren't empty
        sale_seeds = [
            ("Fresh Tomato", 12, 30),
            ("Bluetooth Earbuds", 2, 1299),
            ("Toned Milk 500ml", 20, 27),
            ("Phone Tempered Glass", 15, 99),
            ("Basmati Rice 5kg", 5, 420),
        ]
        for sku_name, qty, price in sale_seeds:
            product = next((p for p in product_objs.values() if p.name == sku_name), None)
            if not product:
                continue
            sale = models.Sale(total_amount=qty * price, created_by=demo_user.id)
            db.add(sale)
            db.flush()
            db.add(models.SaleItem(sale_id=sale.id, product_id=product.id, quantity=qty, unit_price=price))
            product.quantity = max(0, product.quantity - qty)
            db.add(models.StockMovement(
                product_id=product.id,
                type=models.TransactionTypeEnum.sold,
                quantity=qty,
                notes="Counter sale",
                created_by=demo_user.id,
            ))

        db.commit()
        print("Seed complete: demo login is demo@stockwise.ai / demo1234")
    finally:
        db.close()


if __name__ == "__main__":
    run()
