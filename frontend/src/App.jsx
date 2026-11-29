import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Header from "./components/Header";
import Auth from "./pages/Auth";

function estConnecte() {
  return Boolean(localStorage.getItem("token"));
}

function RouteConnexion() {
  return estConnecte()
    ? <Navigate to="/login" replace />
    : <Auth />;
}

function App() {
  return (
    <BrowserRouter>
      <main className="app">
        <Header />

        <Routes>
          <Route
            path="/login"
            element={<RouteConnexion />}
          />

          <Route
            path="/"
            element={
              <Navigate
                to="/login"
                replace
              />
            }
          />

          <Route
            path="*"
            element={
              <Navigate
                to="/login"
                replace
              />
            }
          />
        </Routes>

        <footer className="app-footer"></footer>
      </main>
    </BrowserRouter>
  );
}

export default App;
