/* 
  Name: Mu'aaz Khan
  Date: 12.01.2026
  CSC 372-01

  This is the AuthForm.jsx page for Daily Planner app. It is responsible for rendering the authentication form and managing the user authentication state. 
  It handles user login and signup functionality.
*/

import { useState } from 'react';

/**
 * The AuthForm component that renders the authentication form and manages user login and signup functionality.
 * @param {Object} props - The component props.
 * @param {Function} props.onAuth - The callback function to be called when the user is authenticated.
 * @returns {JSX.Element} The rendered AuthForm component.
 */
export default function AuthForm({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  /**
   * Handles the form submission for user authentication.
   * @param {Event} e - The form submission event.
   */
  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong');
      onAuth(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const isLogin = mode === 'login';

  return (
    <section className="auth">
      <h2 id="auth-title">{isLogin ? 'Log in' : 'Create an account'}</h2>
      <form onSubmit={handleSubmit}>
        <label>
          Username
          <input value={username} onChange={(e) => setUsername(e.target.value)}
            autoComplete="username" required minLength={3} maxLength={30} />
        </label>
        <label>
          Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            autoComplete={isLogin ? 'current-password' : 'new-password'} required minLength={8} />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={busy}>{isLogin ? 'Log in' : 'Sign up'}</button>
      </form>
      <p className="switch">
        {isLogin ? 'New here?' : 'Already have an account?'}{' '}
        <button className="link" onClick={() => { setMode(isLogin ? 'signup' : 'login'); setError(''); }}>
          {isLogin ? 'Create an account' : 'Log in'}
        </button>
      </p>
    </section>
  );
}
