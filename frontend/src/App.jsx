



import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState(null);
  const [loginLoading, setLoginLoading] = useState(false);
  const [showLogin, setShowLogin] = useState(false);

  async function loadBooks() {
    try {
      const response = await fetch("/api/books/");
      if (!response.ok) throw new Error();
      const data = await response.json();
      setBooks(data.books);
      setError("");
    } catch {
      setError("Unable to load books. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBooks();
  }, []);

  async function handleLogin(event) {
    event.preventDefault();
    setMessage("");
    setLoginLoading(true);

    try {
      const response = await fetch("/api/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok) {
        setUser(data);
        setPassword("");
        setShowLogin(false);
        setMessage(`Welcome, ${data.username}!`);
      } else {
        setMessage(data.message);
      }
    } catch {
      setMessage("Unable to log in. Please try again.");
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleLogout() {
    try {
      const response = await fetch("/api/logout/", {
        method: "POST",
        credentials: "include",
      });

      if (response.ok) {
        setUser(null);
        setMessage("You have logged out.");
      }
    } catch {
      setMessage("Unable to log out. Please try again.");
    }
  }

  async function borrowBook(bookId) {
    setMessage("");

    try {
      const response = await fetch("/api/borrow/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ book_id: bookId }),
      });

      const data = await response.json();
      setMessage(data.message);

      if (response.ok) {
        await loadBooks();
      }
    } catch {
      setMessage("Something went wrong. Please try again.");
    }
  }

  return (
    <div className="app">
      <header className="header">
        <a className="logo" href="/">
          Ouidah<span>Reads.</span>
        </a>

        <div className="header-right">
          <span className="header-note">Your community library</span>

          {user ? (
            <div className="account-menu">
              <span className="member-name">{user.username}</span>
              <button onClick={handleLogout} className="account-button">
                Log out
              </button>
            </div>
          ) : (
            <div className="login-dropdown">
              <button
                className="account-button"
                onClick={() => {
                  setShowLogin(!showLogin);
                  setMessage("");
                }}
              >
                Member Login
              </button>

              {showLogin && (
                <form className="login-popup" onSubmit={handleLogin}>
                  <h3>Welcome back</h3>
                  <p>Log in to borrow books from our collection.</p>

                  <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    required
                  />

                  <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                  />

                  <button type="submit" disabled={loginLoading}>
                    {loginLoading ? "Logging in..." : "Log in"}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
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

        {message && <p className="message">{message}</p>}

        <section className="collection">
          <div className="section-heading">
            <div>
              <p className="eyebrow">THE LIBRARY</p>
              <h2>Our book collection</h2>
            </div>
            <span className="book-count">{books.length} books</span>
          </div>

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

                      {book.available && user && (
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
