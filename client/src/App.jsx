/* 
  Name: Mu'aaz Khan
  Date: 12.01.2026
  CSC 372-01

  This is the App.jsx page for Daily Planner app. It is responsible for rendering the main application and managing the user authentication state. 
  It checks if the user is logged in and displays either the Planner component or the AuthForm component accordingly. It also handles user logout functionality.
*/

import { useEffect, useState } from 'react';
import AuthForm from './AuthForm.jsx';
import Planner from './Planner.jsx';

/**
 * The main App component that manages user authentication and renders the appropriate components based on the user's login state.
 * @returns {JSX.Element} The rendered App component.
 */
export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function checkLogin() {
      try {
        const res = await fetch('/api/auth/me', { credentials: 'include' });
        const data = await res.json();
        setUser(data.user);
      } catch {
        setUser(null);
      } finally {
        setChecking(false);
      }
    }
    checkLogin();
  }, []);

  /** Handles user logout by sending a request to the server and updating the user state.
   */
  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
    setUser(null);
  }

  if (checking) return <p className="status">Loading…</p>;

  return (
    <>
      <header className="topbar">
        <h1>Daily Planner</h1>
        {user && (
          <div className="user">
            <span>Signed in as <strong>{user.username}</strong></span>
            <button className="ghost" onClick={handleLogout}>Log out</button>
          </div>
        )}
      </header>
      <main>{user ? <Planner /> : <AuthForm onAuth={setUser} />}</main>
    </>
  );
}
