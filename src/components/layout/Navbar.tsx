
import { useState } from "react";
import { Compass, LogOut, Menu, UserRound, X } from "lucide-react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../features/auth/store/auth.store";
import { getAuthDestination } from "../../features/auth/utils/authRedirect";

const navigation = [
  { label: "Home", to: "/" },
  { label: "Explore tours", to: "/tours" },
  { label: "Itineraries", to: "/itineraries" },
];

function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const logout = useAuthStore((state) => state.logout);

  const closeMobileMenu = () => setMobileMenuOpen(false);
  const closeAccountMenu = () => setAccountMenuOpen(false);
  const accountPath = user ? getAuthDestination(user) : "/account";
  const accountLabel = user?.role?.code === "TRAVELER" || user?.role === null
    ? "My account"
    : "Admin dashboard";
  const handleLogout = () => {
    logout();
    closeMobileMenu();
    closeAccountMenu();
    navigate("/", { replace: true });
  };
  const handleAboutClick = () => {
    closeMobileMenu();
    if (location.pathname === "/" && location.hash === "#about") {
      document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition ${
      isActive
        ? "text-teal-700"
        : "text-slate-600 hover:text-teal-700"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
        <Link
          to="/"
          onClick={closeMobileMenu}
          className="flex items-center gap-2"
          aria-label="LaagGo home"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white">
            <Compass size={23} />
          </div>

          <span className="text-2xl font-bold tracking-tight">
            Laag<span className="text-teal-700">Go</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-9 md:flex">
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={navLinkClass}
            >
              {item.label}
            </NavLink>
          ))}

          <Link
            to="/#about"
            className="text-sm font-medium text-slate-600 transition hover:text-teal-700"
            onClick={handleAboutClick}
          >
            About us
          </Link>
        </div>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 md:flex">
          {isInitialized && isAuthenticated && user ? (
            <div className="relative">
              <button
                type="button"
                aria-expanded={accountMenuOpen}
                aria-controls="desktop-account-menu"
                onClick={() => setAccountMenuOpen((open) => !open)}
                className="inline-flex max-w-48 items-center gap-2 rounded-full border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <UserRound size={17} aria-hidden="true" />
                <span className="truncate">{user.name}</span>
              </button>
              {accountMenuOpen && (
                <div
                  id="desktop-account-menu"
                  className="absolute right-0 top-full z-50 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-2 shadow-lg"
                >
                  <Link
                    to={accountPath}
                    onClick={closeAccountMenu}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    {accountLabel}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-700 hover:bg-red-50"
                  >
                    <LogOut size={16} aria-hidden="true" />
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : isInitialized ? (
            <>
              <Link
                to="/login"
                className="rounded-full px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Log in
              </Link>

              <Link
                to="/register"
                className="rounded-full bg-teal-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-teal-800"
              >
                Get started
              </Link>
            </>
          ) : null}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="rounded-lg p-2 text-slate-700 transition hover:bg-slate-100 md:hidden"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {/* Mobile navigation */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-slate-100 bg-white px-5 py-5 md:hidden"
        >
          <div className="flex flex-col gap-5">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                onClick={closeMobileMenu}
                className={navLinkClass}
              >
                {item.label}
              </NavLink>
            ))}

            <Link
              to="/#about"
              onClick={handleAboutClick}
              className="text-sm font-medium text-slate-600"
            >
              About us
            </Link>

            {isInitialized && isAuthenticated && user ? (
              <div className="flex flex-col gap-3 border-t border-slate-100 pt-4">
                <p className="truncate text-sm font-semibold text-slate-800">
                  Signed in as {user.name}
                </p>
                <Link
                  to={accountPath}
                  onClick={closeMobileMenu}
                  className="text-sm font-medium text-teal-700"
                >
                  {accountLabel}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-2 text-left text-sm font-semibold text-red-700"
                >
                  <LogOut size={16} aria-hidden="true" />
                  Log out
                </button>
              </div>
            ) : isInitialized ? (
              <div className="flex gap-3 border-t border-slate-100 pt-4">
                <Link
                  to="/login"
                  onClick={closeMobileMenu}
                  className="flex-1 rounded-full border border-slate-200 px-4 py-3 text-center text-sm font-semibold"
                >
                  Log in
                </Link>

                <Link
                  to="/register"
                  onClick={closeMobileMenu}
                  className="flex-1 rounded-full bg-teal-700 px-4 py-3 text-center text-sm font-semibold text-white"
                >
                  Get started
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
