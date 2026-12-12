import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './routes/ProtectedRoute';
import AdminLayout from './layouts/AdminLayout';
import Home from './pages/Home';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import ManageVideos from './pages/ManageVideos';
import AddVideo from './pages/AddVideo';
import EditVideo from './pages/EditVideo';
import ManageCategories from './pages/ManageCategories';
import ManagePortfolio from './pages/ManagePortfolio';
import ManageTestimonials from './pages/ManageTestimonials';
import Settings from './pages/Settings';
import StarCursor from './components/StarCursor';

export default function App() {
  return (
    <>
      <StarCursor />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/videos" element={<ManageVideos />} />
            <Route path="/admin/videos/new" element={<AddVideo />} />
            <Route path="/admin/videos/:id/edit" element={<EditVideo />} />
            <Route path="/admin/categories" element={<ManageCategories />} />
            <Route path="/admin/portfolio" element={<ManagePortfolio />} />
            <Route path="/admin/testimonials" element={<ManageTestimonials />} />
            <Route path="/admin/settings" element={<Settings />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
