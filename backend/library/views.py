
import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth import authenticate, login, logout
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
def login_view(request):
    if request.method != "POST":
        return JsonResponse({"message": "POST request required"}, status=405)

    data = json.loads(request.body)
    username = data.get("username")
    password = data.get("password")

    user = authenticate(request, username=username, password=password)

    if user is None:
        return JsonResponse({"message": "Invalid username or password"}, status=401)

    login(request, user)

    return JsonResponse({
        "message": "Login successful",
        "username": user.username,
        "email": user.email,
        "is_staff": user.is_staff
    })


@csrf_exempt
def logout_view(request):
    logout(request)
    return JsonResponse({"message": "Logged out successfully"})


@csrf_exempt
def borrow_book(request):
    if request.method != "POST":
        return JsonResponse({"message": "POST request required"}, status=405)

    if not request.user.is_authenticated:
        return JsonResponse({"message": "Please log in first"}, status=401)

    data = json.loads(request.body)
    book_id = data.get("book_id")

    try:
        member = Member.objects.get(email=request.user.email)
    except Member.DoesNotExist:
        return JsonResponse({"message": "Member account not found"}, status=404)

    try:
        book = Book.objects.get(id=book_id)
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
