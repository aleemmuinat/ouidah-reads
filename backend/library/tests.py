import json
from django.test import TestCase
from django.contrib.auth.models import User
from .models import Book, Member, Loan


class BorrowBookTests(TestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="testuser",
            email="test@example.com",
            password="testpass123"
        )

        self.member = Member.objects.create(
            name="Test Member",
            email="test@example.com"
        )

        self.book = Book.objects.create(
            title="Test Book",
            author="Test Author",
            available=True
        )

    def test_member_can_borrow_available_book(self):
        self.client.login(
            username="testuser",
            password="testpass123"
        )

        response = self.client.post(
            "/api/borrow/",
            data=json.dumps({"book_id": self.book.id}),
            content_type="application/json"
        )

        self.assertEqual(response.status_code, 201)

        self.book.refresh_from_db()
        self.assertFalse(self.book.available)

        self.assertTrue(
            Loan.objects.filter(
                member=self.member,
                book=self.book
            ).exists()
        )

    def test_cannot_borrow_book_without_login(self):
        response = self.client.post(
            "/api/borrow/",
            data=json.dumps({"book_id": self.book.id}),
            content_type="application/json"
        )

        self.assertEqual(response.status_code, 401)

    def test_cannot_borrow_book_already_on_loan(self):
        self.client.login(
            username="testuser",
            password="testpass123"
        )

        self.book.available = False
        self.book.save()

        response = self.client.post(
            "/api/borrow/",
            data=json.dumps({"book_id": self.book.id}),
            content_type="application/json"
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(
            response.json()["message"],
            "This book is already on loan"
        )