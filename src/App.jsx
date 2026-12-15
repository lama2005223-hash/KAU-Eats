import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import AdminRoute from './routes/AdminRoute.jsx';
import Home from './pages/Home.jsx';

// Route-based code splitting: everything except Home loads on demand.
const Explore = lazy(() => import('./pages/Explore.jsx'));
const PlaceDetails = lazy(() => import('./pages/PlaceDetails.jsx'));
const Compare = lazy(() => import('./pages/Compare.jsx'));
const Login = lazy(() => import('./pages/Login.jsx'));
const Register = lazy(() => import('./pages/Register.jsx'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword.jsx'));
const Favorites = lazy(() => import('./pages/Favorites.jsx'));
const Profile = lazy(() => import('./pages/Profile.jsx'));
const SuggestUpdate = lazy(() => import('./pages/SuggestUpdate.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout.jsx'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard.jsx'));
const ManagePlaces = lazy(() => import('./pages/admin/ManagePlaces.jsx'));
const ManageMenus = lazy(() => import('./pages/admin/ManageMenus.jsx'));
const ManageUsers = lazy(() => import('./pages/admin/ManageUsers.jsx'));
const ManageReviews = lazy(() => import('./pages/admin/ManageReviews.jsx'));
const ManageSuggestions = lazy(() => import('./pages/admin/ManageSuggestions.jsx'));

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="explore" element={<Explore />} />
        <Route path="places/:placeId" element={<PlaceDetails />} />
        <Route path="compare" element={<Compare />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />

        <Route element={<ProtectedRoute />}>
          <Route path="favorites" element={<Favorites />} />
          <Route path="profile" element={<Profile />} />
          <Route path="suggest-update" element={<SuggestUpdate />} />
        </Route>

        <Route path="admin" element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="places" element={<ManagePlaces />} />
            <Route path="menus" element={<ManageMenus />} />
            <Route path="users" element={<ManageUsers />} />
            <Route path="reviews" element={<ManageReviews />} />
            <Route path="suggestions" element={<ManageSuggestions />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
