
import { useEffect, useState } from "react";
import "./App.css";

const MEMBER_ID = 1;

function App() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadBooks() {
    try {
      const response = await fetch("/api/books/");
      if (!response.ok) throw new Error("Could not load books.");
      const data = await response.json();
      setBooks(data.books);
      setError("");
    } catch (err) {
      setError("Unable to load books. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBooks();
  }, []);

  async function borrowBook(bookId) {
    setMessage("");

    try {
      const response = await fetch("/api/borrow/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          member_id: MEMBER_ID,
          book_id: bookId,
        }),
      });

      const data = await response.json();
      setMessage(data.message);
      
      if (response.ok) {
        await loadBooks();
      }
    } catch (err) {
      setMessage("Something went wrong. Please try again.");
    }
  }

  return (
    <div className="app">
      <header className="header">
        <a className="logo" href="/">Ouidah<span>Reads.</span></a>
        <span className="header-note">Your community library</span>
      </header>

      <main>
        <section className="hero">
          <p className="eyebrow">DISCOVER · READ · BORROW</p>
          <h1>A good book can<br />take you anywhere.</h1>
          <p className="hero-text">
            Explore our collection and find your next favourite read.
            Check availability and borrow a book with ease.
          </p>
        </section>

        <section className="collection">
          <div className="section-heading">
            <div>
              <p className="eyebrow">THE LIBRARY</p>
              <h2>Our book collection</h2>
            </div>
            <span className="book-count">{books.length} books</span>
          </div>

          {message && <p className="message">{message}</p>}
          {loading && <p>Loading books...</p>}
          {error && <p className="error">{error}</p>}

          {!loading && !error && (
            <div className="book-grid">
              {books.map((book) => (
                <article className="book-card" key={book.id}>
                  <div className="book-cover">
                    <span>OU I D A H</span>
                    <span className="cover-mark">R</span>
                    <span>COMMUNITY LIBRARY</span>
                  </div>

                  <div className="book-info">
                    <h3>{book.title}</h3>
                    <p className="author">{book.author}</p>

                    <div className="book-footer">
                      <span className={book.available ? "available" : "unavailable"}>
                        {book.available ? "Available" : "On loan"}
                      </span>

                      {book.available && (
                        <button onClick={() => borrowBook(book.id)}>
                          Borrow
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <footer>
        <p>Ouidah Reads · Bringing our community closer to books.</p>
      </footer>
    </div>
  );
}

export default App;
