from django.contrib import admin, messages
from django.utils import timezone
from django.db import transaction
from .models import Book, Member, Loan


@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ("title", "author", "available")


@admin.register(Member)
class MemberAdmin(admin.ModelAdmin):
    list_display = ("name", "email")


@admin.register(Loan)
class LoanAdmin(admin.ModelAdmin):
    list_display = ("member", "book", "borrowed_at", "returned_at", "status")

    list_filter = ("returned_at", "borrowed_at")

    search_fields = ("member__name", "book__title")

    actions = ["mark_as_returned"]

    @admin.display(description="Loan Status")
    def status(self, obj):
        if obj.returned_at:
            return "Returned"
        return "On loan"

    @admin.action(description="Mark selected loans as returned")
    def mark_as_returned(self, request, queryset):
        active_loans = queryset.filter(returned_at__isnull=True)

        count = 0

        with transaction.atomic():
            for loan in active_loans.select_related("book"):
                loan.returned_at = timezone.now()
                loan.save(update_fields=["returned_at"])

                loan.book.available = True
                loan.book.save(update_fields=["available"])

                count += 1

        self.message_user(
            request,
            f"{count} book(s) successfully marked as returned.",
            messages.SUCCESS
        )