import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authenticatedFetch } from "../services/authService";

const API_URL = import.meta.env.VITE_API_URL;

function Navbar() {
  const estConnecte = Boolean(localStorage.getItem("token"));
  const [recherche, setRecherche] = useState("");
  const [resultats, setResultats] = useState([]);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [rechercheOuverte, setRechercheOuverte] = useState(false);

  const searchContainerRef = useRef(null);
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("auth-changed"));
    setMenuOuvert(false);
    setRechercheOuverte(false);
    setRecherche("");
    setResultats([]);
    navigate("/login", { replace: true });
  }

  useEffect(() => {
    const gererClicExterieur = (event) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target)
      ) {
        setRechercheOuverte(false);
      }
    };

    document.addEventListener("mousedown", gererClicExterieur);
    document.addEventListener("touchstart", gererClicExterieur);

    return () => {
      document.removeEventListener("mousedown", gererClicExterieur);
      document.removeEventListener("touchstart", gererClicExterieur);
    };
  }, []);

  return (
    <nav className="navbar navbar-light">
      <Link className="navbar-brand" to={estConnecte ? "/rooms" : "/login"}>
        EasyBooking
      </Link>

      {estConnecte && (
        <div className="profile-menu-container">
          <button
            type="button"
            className="profile-link"
            aria-label="Ouvrir le menu utilisateur"
            aria-expanded={menuOuvert}
            aria-haspopup="true"
            onClick={() => setMenuOuvert((ouvert) => !ouvert)}
          >
            <i className="bi bi-person-circle" aria-hidden="true"></i>
          </button>

          {menuOuvert && (
            <div className="profile-dropdown">
              <Link
                className="profile-dropdown-item"
                to="/history"
                onClick={() => setMenuOuvert(false)}
              >
                <i className="bi bi-clock-history" aria-hidden="true"></i>
                Mes réservations
              </Link>
              <button
                type="button"
                className="profile-dropdown-item"
                onClick={handleLogout}
              >
                <i className="bi bi-box-arrow-right" aria-hidden="true"></i>
                Déconnexion
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

export default Navbar;
