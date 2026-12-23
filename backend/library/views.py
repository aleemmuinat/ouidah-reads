import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .models import Book, Member, Loan


def book_list(request):
    books = Book.objects.all().values(
        "id",
        "title",
        "author",
        "available"
    )

    return JsonResponse({"books": list(books)})

@csrf_exempt
def borrow_book(request):
    if request.method != "POST":
        return JsonResponse({"message": "POST request required"}, status=405)

    data = json.loads(request.body)
    member_id = data.get("member_id")
    book_id = data.get("book_id")

    try:
        member = Member.objects.get(id=member_id)
        book = Book.objects.get(id=book_id)
    except Member.DoesNotExist:
        return JsonResponse({"message": "Member not found"}, status=404)
    except Book.DoesNotExist:
        return JsonResponse({"message": "Book not found"}, status=404)

    if not book.available:
        return JsonResponse(
            {"message": "This book is already on loan"},
            status=400
        )

    Loan.objects.create(member=member, book=book)

    book.available = False
    book.save()

    return JsonResponse({"message": "Borrowed"}, status=201)    