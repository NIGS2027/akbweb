import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from "./context/AuthContext";
import StartupSplash from "./components/StartupSplash";

// Get root element
const rootElement = document.getElementById('root');

// Validate root element exists
if (!rootElement) {
  throw new Error('Root element with id="root" not found in index.html');
}

// Only use StrictMode in development for double-render checks
const isDevelopment = import.meta.env.DEV;

try {
  createRoot(rootElement).render(
    isDevelopment ? (
      <StrictMode>
        <AuthProvider>
          <App />
        </AuthProvider>
      </StrictMode>
    ) : (
      <AuthProvider>
        <App />
      </AuthProvider>
    ),
  );
} catch (error) {
  console.error('Failed to render application:', error);
  rootElement.innerHTML = '<p style="color:red; text-align:center; margin-top:50px;">Failed to load application. Please refresh the page.</p>';
}
