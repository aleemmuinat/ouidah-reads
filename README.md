# Ouidah Reads

## 1. How to Run the Application

### Backend

Open a terminal in the project folder and run:

```powershell
cd backend
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
.\venv\Scripts\python.exe manage.py migrate
.\venv\Scripts\python.exe manage.py runserver
```

The backend runs at `http://127.0.0.1:8000/`.

### Frontend

Open a second terminal in the project folder and run:

```powershell
cd frontend
npm install
npm run dev
```

Open the frontend address displayed in the terminal, usually `http://localhost:5173/`.

## 2. Video Demonstration

[Watch Ouidah Reads – Community Library Management System Demo](https://drive.google.com/file/d/1gDtS9fQLd0uZAOBNIXL9MGyM8SSV6SMA/view?usp=sharing)
## 3. Application Functionality

### React Page

The React page fetches books from the Django backend and displays their titles, authors and availability.

- **Loading state:** Displays a loading message while books are being fetched.
- **Error state:** Displays an error message if the books cannot be loaded.
- **Availability:** Shows whether each book is Available or On loan.
- **Borrow button:** Appears only for available books.
- **Page update:** After a successful borrowing request, the page reloads the book list to show the updated availability.

### Books Endpoint

`GET /api/books/`

Returns a list of books with their IDs, titles, authors and availability status in JSON format.

### Borrowing Endpoint and Rules

`POST /api/borrow/`

Accepts a member ID and book ID in the JSON request body.

The endpoint applies these rules:

- **201 Created:** Creates a loan and marks the book as unavailable when borrowing succeeds.
- **400 Bad Request:** Prevents borrowing a book that is already on loan.
- **404 Not Found:** Returns an error if the member or book does not exist.
- **405 Method Not Allowed:** Rejects requests that are not POST requests.

## 4. AI Prompts Used

### Prompt 1: Backend Development

 Act as a Django backend developer.Build the backend for a community library application with Book, Member and Loan models, a books endpoint and a borrowing endpoint. A small community library currently records borrowed books in a notebook. The librarian needs to track who has each book, while members need to check book availability before visiting. Use plain Django function views and JsonResponse. Do not use Django REST Framework, tokens, payments, fines or features outside the client's requirements.Provide the models, admin registration, URL routes and views needed to implement the library's requirements.

### Prompt 2: Frontend Development

Act as a React frontend developer.Build a page where members can view available books and borrow them. The Django backend provides a books endpoint and a borrowing endpoint. The application is called Ouidah Reads.Use React and Display book titles, authors and availability. Show loading and error states. Only display the Borrow button for available books. Do not add features outside the client's requirements.Provide the React page that fetches books, sends borrowing requests and updates book availability after a successful borrow.

### Prompt 3: Testing

Act as a Django software tester. Write a test for the borrowing rule. A book that is already on loan must not be borrowed again. Use Django's built-in testing tools. Do not use additional testing frameworks. Provide a test that checks for HTTP 400 and the message "This book is already on loan".

## 5. What AI Got Wrong and What I Changed

AI initially confused the main Django URL configuration file (`config/urls.py`) with the library app's URL file (`library/urls.py`). I clarified the correct file locations and made sure the API routes were included correctly.

## Member Login and Authentication

Ouidah Reads uses Django's built-in authentication system to manage member accounts and login sessions.

- Members log in using their individual usernames and passwords.
- The system identifies each member through the email address linked to their account.
- Members must be logged in before borrowing books.
- Each loan is associated with the member who borrowed the book.
- Members can log in and borrow books using their own accounts.
- Members can log out of their accounts.

## Borrowing Books

- Members can view the library's book collection and availability.
- Only available books can be borrowed.
- When a book is borrowed, its availability changes to unavailable.
- The system records the member and book associated with each loan.

## Automated Testing

The borrowing functionality has automated tests covering:

- Successful borrowing by an authenticated member.
- Preventing borrowing without login.
- Preventing a book that is already on loan from being borrowed again.

## Book Returns and Loan Management

Ouidah Reads maintains a record of borrowed and returned books.

- Each loan records the borrowing date.
- When a book is returned, the system records its return date and time.
- Returned books become available for other members.
- Previous loan records are preserved as borrowing history.
- Librarians can mark loans as returned through Django Admin.

## Administrator Roles

The application uses Django's built-in authentication and permissions.

**Superadmin**
- Has full system permissions.
- Can manage users, books, members and loans.
- Can manage staff permissions.

**Librarian**
- Has staff access to Django Admin.
- Can view, add and edit books, members and loans.
- Can mark borrowed books as returned.
- Does not have unrestricted superuser privileges.

**Members**
- Can log in using their individual accounts.
- Can view book availability.
- Can borrow available books.
- Cannot access Django Admin.
