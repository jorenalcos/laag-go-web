import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

const HomePage = lazy(() => import("../pages/HomePage"));
const ToursPage = lazy(() => import("../pages/ToursPage"));
const ItinerariesPage = lazy(() => import("../pages/ItinerariesPage"));
const ItineraryDetailsPage = lazy(() => import("../pages/ItineraryDetailsPage"));
const LoginPage = lazy(() => import("../pages/LoginPage"));
const RegisterPage = lazy(() => import("../pages/RegisterPage"));
const NotFoundPage = lazy(() => import("../pages/NotFoundPage"));
const AdminUnauthorizedPage = lazy(() => import("../features/auth/pages/AdminUnauthorizedPage"));
const TourDetailsPage = lazy(() => import("../pages/TourDetailsPage"));
const TravelerAccountPage = lazy(() => import("../pages/TravelerAccountPage"));
const AdminLoginPage = lazy(() => import("../features/auth/pages/AdminLoginPage"));

const AdminDashboardPage = lazy(() => import("../features/admin/pages/AdminDashboardPage"),);
const AdminLayout = lazy(() => import("../components/admin/AdminLayout"),);
const ProtectedRoute = lazy(() => import("../features/auth/components/ProtectedRoute"),);
const InquiriesPage = lazy(() => import("../features/inquiries/pages/InquiriesPage"),);
const InquiryDetailsPage = lazy(() => import("../features/inquiries/pages/InquiryDetailsPage"),);
const AdminItinerariesPage = lazy(() => import("../features/itineraries/pages/AdminItinerariesPage"),);
const AdminToursPage = lazy(() => import("../features/tours/pages/AdminToursPage"),);
const DestinationManagementPage = lazy(() => import("../features/destinations/pages/DestinationManagementPage"),);
const QuotationsPage = lazy(() => import("../features/quotations/pages/QuotationsPage"),);
const CreateQuotationPage = lazy(() => import("../features/quotations/pages/CreateQuotationPage"),);
const QuotationDetailsPage = lazy(() => import("../features/quotations/pages/QuotationDetailsPage"),);
const BookingsPage = lazy(() => import("../features/bookings/pages/BookingsPage"),);
const CreateBookingPage = lazy(() => import("../features/bookings/pages/CreateBookingPage"),);
const BookingDetailsPage = lazy(() => import("../features/bookings/pages/BookingDetailsPage"),);
const UserManagementPage = lazy(() => import("../features/users/pages/UserManagementPage"),);

function PageLoader() {
  return (
    <div
      className="flex min-h-screen items-center justify-center"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-teal-700" />
        <p className="text-sm text-slate-500">Loading LaagGo...</p>
      </div>
    </div>
  );
}

function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/tours" element={<ToursPage />} />
        <Route path="/itineraries" element={<ItinerariesPage />} />
        <Route path="/itineraries/:id" element={<ItineraryDetailsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<NotFoundPage />} />
        <Route path="/tours/:slug" element={<TourDetailsPage />} />

        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route element={<ProtectedRoute allowedRoles={["TRAVELER"]} allowRoleless redirectTo="/login" />}>
          <Route path="/account" element={<TravelerAccountPage />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/admin/unauthorized" element={<AdminUnauthorizedPage />} />
        </Route>

        <Route
          element={
            <ProtectedRoute
              allowedRoles={["ADMIN", "MANAGER", "OPERATOR"]}
              requiredPermission="dashboard:view"
            />
          }
        >
          <Route path="/admin" element={<AdminLayout />}>
            <Route
              index
              element={<Navigate to="/admin/dashboard" replace />}
            />
            <Route
              path="dashboard"
              element={<AdminDashboardPage />}
            />
            <Route element={<ProtectedRoute requiredPermission="inquiry:read" />}>
              <Route path="inquiries" element={<InquiriesPage />} />
              <Route path="inquiries/:id" element={<InquiryDetailsPage />} />
            </Route>
            <Route element={<ProtectedRoute requiredPermission="quotation:read" />}>
              <Route path="quotations" element={<QuotationsPage />} />
              <Route path="quotations/:id" element={<QuotationDetailsPage />} />
            </Route>
            <Route element={<ProtectedRoute requiredPermission="quotation:create" />}>
              <Route element={<ProtectedRoute requiredPermission="inquiry:read" />}>
                <Route path="quotations/new" element={<CreateQuotationPage />} />
              </Route>
            </Route>
            <Route element={<ProtectedRoute requiredPermission="booking:read" />}>
              <Route path="bookings" element={<BookingsPage />} />
              <Route path="bookings/:id" element={<BookingDetailsPage />} />
            </Route>
            <Route element={<ProtectedRoute requiredPermission="booking:create" />}>
              <Route element={<ProtectedRoute requiredPermission="quotation:read" />}>
                <Route path="bookings/new" element={<CreateBookingPage />} />
              </Route>
            </Route>
            <Route
              element={
                <ProtectedRoute
                  allowedRoles={["ADMIN", "MANAGER", "OPERATOR"]}
                  requiredPermission="itinerary:read"
                />
              }
            >
              <Route path="itineraries" element={<AdminItinerariesPage />} />
            </Route>
            <Route element={<ProtectedRoute requiredPermission="tour:read" />}>
              <Route path="tours" element={<AdminToursPage />} />
            </Route>
            <Route element={<ProtectedRoute requiredPermission="destination:read" />}>
              <Route path="destinations" element={<DestinationManagementPage />} />
            </Route>
            <Route path="users" element={<UserManagementPage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
