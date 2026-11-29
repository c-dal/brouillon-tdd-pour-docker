import "./App.css";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Header from "./components/Header";
import Auth from "./pages/Auth";
import Home from "./pages/Home";
import { BooksProvider } from "./context/BooksContext";

function estConnecte() {
  return Boolean(localStorage.getItem("token"));
}

function RouteConnexion() {
  return estConnecte()
    ? <Navigate to="/home" replace />
    : <Auth />;
}

function RouteProtegee({ children }) {
  return estConnecte()
    ? children
    : <Navigate to="/login" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <BooksProvider>
        <main className="app">
          <Header />

          <Routes>
            <Route
              path="/login"
              element={<RouteConnexion />}
            />

            <Route
              path="/home"
              element={
                <RouteProtegee>
                  <Home />
                </RouteProtegee>
              }
            />

            <Route
              path="/"
              element={
                <Navigate
                  to={estConnecte() ? "/home" : "/login"}
                  replace
                />
              }
            />

            <Route
              path="*"
              element={
                <Navigate
                  to={estConnecte() ? "/home" : "/login"}
                  replace
                />
              }
            />
          </Routes>

          <footer className="app-footer"></footer>
        </main>
      </BooksProvider>
    </BrowserRouter>
  );
}

export default App;
