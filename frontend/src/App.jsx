// App.jsx
import { useEffect, useState } from 'react';
import Header from './components/Header';
import { Routes, Route, Navigate } from 'react-router-dom';
import QuoteList from './components/QuoteList';
import CreateQuote from './components/CreateQuote';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Loader from './components/Loader';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AUTH_URL, QUOTES_URL, apiFetch } from './config';

function App() {
  const [quoteList, setQuoteList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [blockQuote, setBlockQuote] = useState(null);
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  // undefined = încă verificăm cookie-ul, null = neautentificat
  const [user, setUser] = useState(undefined);

  // Token-ul este într-un cookie httpOnly, deci doar serverul ne poate spune cine este autentificat
  useEffect(() => {
    apiFetch(`${AUTH_URL}/me`)
      .then(res => (res.ok ? res.json() : null))
      .then(setUser)
      .catch(() => setUser(null));
  }, []);

  const handleLogout = async () => {
    try {
      const res = await apiFetch(`${AUTH_URL}/logout`, { method: 'POST' });
      if (!res.ok) throw new Error('Logout failed');
      setUser(null);
    } catch (error) {
      console.error(error.message);
      toast.error('Could not log out. Please try again.');
    }
  };

  const handleSessionExpired = () => setUser(null);

  const authPage = (mode) => (
    user ? <Navigate to="/" replace /> : <Auth key={mode} dark={dark} mode={mode} onAuthenticated={setUser} />
  );

  // App este singura sursă pentru temă; componentele o primesc prin prop-ul `dark`
  const handleTheme = () => {
    const newDarkValue = !dark;
    setDark(newDarkValue);
    localStorage.setItem('theme', newDarkValue ? 'dark' : 'light');
  };

  const fetchQuote = () =>
    apiFetch(QUOTES_URL)
      .then(res => {
        if (!res.ok) {
          throw new Error('Failed to fetch quotes');
        }
        return res.json();
      })
      .then(data => {
        setQuoteList(data);
        // Alege un citat aleatoriu pentru pagina principală
        setBlockQuote(data[Math.floor(Math.random() * data.length)] ?? null);
        setError(false);
      })
      .catch(error => {
        console.error(error.message);
        setError(true);
      })
      .finally(() => setLoading(false));

  const reloadQuotes = () => {
    setLoading(true);
    fetchQuote();
  };

  // Funcție pentru actualizarea unui citat
  const handleQuoteUpdated = (updatedQuote) => {
    if (updatedQuote) {
      // Actualizează lista de citate
      setQuoteList(prevList =>
        prevList.map(quote =>
          quote._id === updatedQuote._id ? updatedQuote : quote
        )
      );

      // Actualizează citatul din blockQuote dacă este cel editat
      if (blockQuote && blockQuote._id === updatedQuote._id) {
        setBlockQuote(updatedQuote);
      }
    } else {
      // Dacă s-a șters un citat, reîncarcă toate citatele
      reloadQuotes();
    }
  };

  useEffect(() => {
    fetchQuote();
  }, []);

  return (
    <div className={`min-h-screen ${!dark ? "color-background color-text" : "bg-gray-800 text-white"}`}>
      {/* Un singur container: fiecare container afișează toate toast-urile */}
      <ToastContainer theme={dark ? 'dark' : 'light'} />
      <Header dark={dark} user={user} onLogout={handleLogout} handleChangeTheme={handleTheme} />

      <Routes>
        <Route
          path="/"
          element={
            <Home
              dark={dark}
              user={user}
              onSessionExpired={handleSessionExpired}
              blockQuote={blockQuote}
              loading={loading}
              error={error}
              onQuoteUpdated={handleQuoteUpdated}
            />
          }
        />
        <Route
          path="/quote-list"
          element={
            <QuoteList
              dark={dark}
              user={user}
              onSessionExpired={handleSessionExpired}
              quotes={quoteList}
              loading={loading}
              error={error}
              onQuoteUpdated={handleQuoteUpdated}
            />
          }
        />
        <Route
          path="/add-quote"
          element={
            user === undefined ? (
              <Loader />
            ) : user ? (
              <CreateQuote
                dark={dark}
                onQuoteAdded={reloadQuotes}
                onSessionExpired={handleSessionExpired}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route path="/login" element={authPage('login')} />
        <Route path="/register" element={authPage('register')} />
      </Routes>
    </div>
  );
}

export default App;