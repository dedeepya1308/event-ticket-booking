
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-gray-900 text-white shadow-lg">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <Link to="/events" className="text-2xl font-bold text-indigo-400">
          EventEase
        </Link>

        <div className="flex flex-wrap items-center gap-5">
          {isAuthenticated ? (
            <>
              <Link
  to={user?.role === "ADMIN" ? "/admin/events" : "/events"}
  className="hover:text-indigo-400"
>
  Events
</Link>

              <Link to="/my-bookings" className="hover:text-indigo-400">
                My Bookings
              </Link>

              <span className="text-sm text-gray-300">
                Welcome, {user?.name || "User"}
              </span>

              <button
                onClick={handleLogout}
                className="rounded-lg bg-red-600 px-4 py-2 hover:bg-red-700"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-indigo-400">
                Login
              </Link>

              <Link
                to="/register"
                className="rounded-lg bg-indigo-600 px-4 py-2 hover:bg-indigo-700"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
