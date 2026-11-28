import datetime
import json
import unittest

from sqlalchemy import create_engine, event
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from backend.app.db.base import Base
from backend.app.models.contact import ContactInquiry
from backend.app.models.order import Order
from backend.app.models.product import Product
from backend.app.models.review import Review
from backend.app.services.order_service import get_admin_overview, get_sales_metrics


class DashboardMetricsTests(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine(
            "sqlite://",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        Base.metadata.create_all(bind=self.engine)
        self.db = Session(self.engine)
        self.db.add_all([
            Product(
                slug="active-item",
                name="Active item",
                category="Skincare",
                price="TZS 100",
                price_value=100,
                description="Active product.",
                image="/products/a.jpg",
                is_active=True,
            ),
            Product(
                slug="hidden-item",
                name="Hidden item",
                category="Skincare",
                price="TZS 200",
                price_value=200,
                description="Inactive product.",
                image="/products/b.jpg",
                is_active=False,
            ),
            Order(
                order_ref="PAID-1",
                customer_name="Customer One",
                customer_phone="0700000001",
                customer_address="Mbeya",
                items_json=json.dumps([{"name": "Active item", "quantity": 2}]),
                subtotal=100,
                delivery_fee=0,
                total=100,
                status="completed",
                payment_status="paid",
                created_at=datetime.datetime(2026, 1, 1),
            ),
            Order(
                order_ref="UNPAID-2",
                customer_name="Customer Two",
                customer_phone="0700000002",
                customer_address="Mbeya",
                items_json=json.dumps([{"name": "Hidden item", "quantity": 1}]),
                subtotal=200,
                delivery_fee=0,
                total=200,
                status="pending",
                payment_status="unpaid",
                created_at=datetime.datetime(2026, 1, 2),
            ),
            ContactInquiry(
                name="Customer One",
                email="one@example.com",
                message="Question",
                replied=False,
            ),
            ContactInquiry(
                name="Customer Two",
                email="two@example.com",
                message="Question",
                replied=True,
            ),
            Review(name="Customer One", rating=5, message="Review", approved=False),
            Review(name="Customer Two", rating=5, message="Review", approved=True),
        ])
        self.db.commit()

    def tearDown(self):
        self.db.close()
        self.engine.dispose()

    def test_dashboard_totals_and_metrics_use_fewer_queries(self):
        select_count = 0

        def count_selects(connection, cursor, statement, parameters, context, executemany):
            nonlocal select_count
            if statement.lstrip().lower().startswith("select"):
                select_count += 1

        event.listen(self.engine, "before_cursor_execute", count_selects)
        overview = get_admin_overview(self.db)
        self.assertEqual(select_count, 4)
        self.assertEqual(overview.total_orders, 2)
        self.assertEqual(overview.pending_orders, 1)
        self.assertEqual(overview.paid_orders, 1)
        self.assertEqual(overview.unpaid_orders, 1)
        self.assertEqual(overview.total_revenue, 300)
        self.assertEqual(overview.paid_revenue, 100)
        self.assertEqual(overview.total_products, 2)
        self.assertEqual(overview.active_products, 1)
        self.assertEqual(overview.total_contacts, 2)
        self.assertEqual(overview.unanswered_contacts, 1)
        self.assertEqual(overview.total_reviews, 2)
        self.assertEqual(overview.pending_reviews, 1)

        select_count = 0
        metrics = get_sales_metrics(self.db)
        self.assertEqual(select_count, 3)
        self.assertEqual(metrics.total_orders, 2)
        self.assertEqual(metrics.total_revenue, 300)
        self.assertEqual(metrics.avg_order, 150)
        self.assertEqual([row.total for row in metrics.revenue_by_day], [100, 200])
        self.assertEqual(
            {product.name for product in metrics.top_products},
            {"Active item", "Hidden item"},
        )
        self.assertEqual(len(metrics.recent_orders), 2)
        event.remove(self.engine, "before_cursor_execute", count_selects)


if __name__ == "__main__":
    unittest.main()
