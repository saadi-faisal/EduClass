import { createContext, useContext, useState } from 'react';

// Stores the logged-in user and shows toast messages for the whole app
const AppContext = createContext();

export function AppProvider({ children }) {
  // Read the saved user when the page loads
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user'));
    } catch (error) {
      return null;
    }
  });
  const [toast, setToast] = useState(null);

  // Called after a successful login
  const saveLogin = (token, userData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  // Called after the profile is edited
  const updateUser = (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  return (
    <AppContext.Provider value={{ user, saveLogin, updateUser, logout, showToast }}>
      {children}
      {toast && <div className={'toast toast-' + toast.type}>{toast.message}</div>}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
