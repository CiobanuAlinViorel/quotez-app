import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AUTH_URL, apiFetch } from '../config';
import Loader from '../components/Loader';

// Pagina de login și cea de înregistrare; `mode` este "login" sau "register"
const Auth = ({ dark, mode, onAuthenticated }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const isLogin = mode === 'login';

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await apiFetch(`${AUTH_URL}/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      onAuthenticated(data);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const labelClass = `block text-sm font-medium montserrat-font ${dark ? 'text-gray-200' : 'text-gray-700'}`;
  const inputClass = 'w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition';

  return (
    <section className={`max-w-md mx-auto mt-8 p-6 rounded-lg shadow-lg ${dark ? 'bg-gray-900 text-white' : ''}`}>
      <h2 className="text-2xl font-semibold text-center mb-6 poppins-regular">{isLogin ? 'Log in' : 'Create an account'}</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label htmlFor="email" className={labelClass}>Email</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
            className={inputClass}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className={labelClass}>Password</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            minLength={isLogin ? undefined : 8}
            required
            className={inputClass}
          />
          {!isLogin && <p className="text-sm text-gray-500">At least 8 characters</p>}
        </div>

        {error && <p role="alert" className="text-red-500 text-center">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-900 text-white px-6 py-2 rounded-lg transition duration-300 ease-in-out hover:bg-blue-700 disabled:bg-blue-300 cursor-pointer"
        >
          {loading ? <Loader /> : <span>{isLogin ? 'Log in' : 'Sign up'}</span>}
        </button>
      </form>

      <p className="text-center mt-6">
        {isLogin ? "Don't have an account? " : 'Already have an account? '}
        <Link to={isLogin ? '/register' : '/login'} className="underline">
          {isLogin ? 'Sign up' : 'Log in'}
        </Link>
      </p>
    </section>
  );
};

export default Auth;
