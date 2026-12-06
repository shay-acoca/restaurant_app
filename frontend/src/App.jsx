import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import LoadingSpinner from './components/UI/LoadingSpinner';
import ProtectedRoute from './components/Auth/ProtectedRoute';

// Lazy loaded pages for better performance
// V3: real catalog (OpenStreetMap), Flavors AI, planner, budget, comparison.
const Home = lazy(() => import('./features/discovery/pages/Home'));
const Discover = lazy(() => import('./features/discovery/pages/Discover'));
const RestaurantPage = lazy(() => import('./features/discovery/pages/RestaurantPage'));
const Assistant = lazy(() => import('./features/discovery/pages/Assistant'));
const PlanEvening = lazy(() =>
  import('./features/discovery/pages/Tools').then((m) => ({ default: m.PlanEvening }))
);
const BudgetPlanner = lazy(() =>
  import('./features/discovery/pages/Tools').then((m) => ({ default: m.BudgetPlanner }))
);
const Compare = lazy(() =>
  import('./features/discovery/pages/Tools').then((m) => ({ default: m.Compare }))
);
const MySpace = lazy(() =>
  import('./features/discovery/pages/Tools').then((m) => ({ default: m.MySpace }))
);
const Login = lazy(() => import('./pages/Auth/Login'));
const Register = lazy(() => import('./pages/Auth/Register'));
const ForgotPassword = lazy(() => import('./pages/Auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/Auth/ResetPassword'));
const Contact = lazy(() => import('./pages/Contact'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const AboutProject = lazy(() => import('./pages/AboutProject'));
const NotFound = lazy(() => import('./pages/NotFound'));
const Unauthorized = lazy(() => import('./pages/Unauthorized'));
const FeatureUnavailable = lazy(() => import('./pages/FeatureUnavailable'));
const OwnerRestaurants = lazy(() => import('./pages/OwnerRestaurants'));
const UserDashboard = lazy(() => import('./pages/UserDashboard'));
const Profile = lazy(() => import('./pages/Profile'));
const Favorites = lazy(() => import('./pages/Favorites'));
const Reservations = lazy(() => import('./pages/Reservations'));

function App() {
  return (
    <Router>
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          <Route path="/" element={<Layout />}>
            {/* ESSENTIAL ROUTES - Restaurant Guide */}
            <Route index element={<Home />} />
            <Route path="restaurants" element={<Discover />} />
            <Route path="restaurants/:id" element={<RestaurantPage />} />
            <Route path="assistant" element={<Assistant />} />
            <Route path="plan" element={<PlanEvening />} />
            <Route path="budget" element={<BudgetPlanner />} />
            <Route path="compare" element={<Compare />} />
            <Route path="my-space" element={<MySpace />} />
            {/* V2 dish pages tied invented prices to restaurants: retired in V3. */}
            <Route path="dishes" element={<Navigate to="/restaurants" replace />} />
            <Route path="dishes/:id" element={<Navigate to="/restaurants" replace />} />
            <Route path="contact" element={<Contact />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
            <Route path="reset-password" element={<ResetPassword />} />
            <Route path="privacy" element={<Privacy />} />
            <Route path="terms" element={<Terms />} />
            <Route path="about-project" element={<AboutProject />} />
            <Route path="unauthorized" element={<Unauthorized />} />

            {/* User Dashboard */}
            <Route
              path="user-dashboard"
              element={
                <ProtectedRoute>
                  <UserDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="profile/:id"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            {/* Favorites live in the browser, so they work without an account */}
            <Route path="favorites" element={<Favorites />} />
            <Route
              path="reservations"
              element={
                <ProtectedRoute>
                  <Reservations />
                </ProtectedRoute>
              }
            />

            {/* Business Dashboard */}
            <Route
              path="my-restaurants"
              element={
                <ProtectedRoute requireBusiness>
                  <OwnerRestaurants />
                </ProtectedRoute>
              }
            />
            <Route path="dashboard" element={<Navigate to="/my-restaurants" replace />} />
            <Route
              path="dashboard/*"
              element={
                <ProtectedRoute requireBusiness>
                  <FeatureUnavailable />
                </ProtectedRoute>
              }
            />

            {/* Admin Panel */}
            {/* Google Places import removed in V3: a paid API, and its data could not be republished. */}
            <Route
              path="admin"
              element={
                <ProtectedRoute requireAdmin>
                  <FeatureUnavailable />
                </ProtectedRoute>
              }
            />
            <Route
              path="admin/*"
              element={
                <ProtectedRoute requireAdmin>
                  <FeatureUnavailable />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
