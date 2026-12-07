
import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Header from "./components/Header";
import Auth from "./pages/Auth";
import Rooms from "./pages/Rooms";
import Reservation from "./pages/Reservation";

function estConnecte() {
  return Boolean(localStorage.getItem("token"));
}

function RouteConnexion() {
  return estConnecte()
    ? <Navigate to="/home" replace />
    : <Auth />;
}

function RouteProtegee({ element }) {
  return estConnecte() ? element : <Navigate to="/login" replace />;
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
            element={<Navigate to="/login" replace />}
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
            path="*"
            element={<Navigate to="/login" replace />}
          />

          <Route
            path="/rooms"
            element={
              <RouteProtegee element={<Rooms />} />
            }
          />

          <Route
            path="/rooms/:roomId"
            element={<RouteProtegee element={<Reservation />} />}
          />
        </Routes>

        <footer className="app-footer"></footer>
      </main>
    </BrowserRouter>
  );
}

export default App;
