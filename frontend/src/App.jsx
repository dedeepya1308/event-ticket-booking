import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Events from "./pages/Events";
import EventDetails from "./pages/EventDetails";
import Booking from "./pages/Booking";
import MyBookings from "./pages/MyBookings";
import Navbar from "./components/Navbar";
import AdminDashboard from "./pages/AdminDashboard";
import ProtectedAdminRoute from "./components/ProtectedAdminRoute";
import CreateEvent from "./pages/CreateEvent";
import AdminEvents from "./pages/AdminEvents";
import EditEvent from "./pages/EditEvent";
import ManageSeats from "./pages/ManageSeats";
import AdminBookings from "./pages/AdminBookings";
import BookingConfirmation from "./pages/BookingConfirmation";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar/>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/events" element={<Events />} />
          <Route path="/events/:id" element={<EventDetails />} />
          <Route path="/events/:id/book" element={<Booking />} />
          <Route path="/my-bookings" element={<MyBookings />} />
          <Route
  path="/booking-confirmation"
  element={<BookingConfirmation />}
/>
          <Route path="/admin/create-event" element={<CreateEvent />} />
          <Route
  path="/admin"
  element={
    <ProtectedAdminRoute>
      <AdminDashboard />
    </ProtectedAdminRoute>
  }
          />
          <Route
  path="/admin/events/create"
  element={
    <ProtectedAdminRoute>
      <CreateEvent />
    </ProtectedAdminRoute>
  }
          />
          <Route
  path="/admin/events"
  element={
    <ProtectedAdminRoute>
      <AdminEvents />
    </ProtectedAdminRoute>
  }
          />
          <Route
  path="/admin/events/:id/edit"
  element={
    <ProtectedAdminRoute>
      <EditEvent />
    </ProtectedAdminRoute>
  }
/>
          <Route
  path="/admin/seats"
  element={
    <ProtectedAdminRoute>
      <ManageSeats />
    </ProtectedAdminRoute>
  }
          />
          <Route
  path="/admin/bookings"
  element={
    <ProtectedAdminRoute>
      <AdminBookings />
    </ProtectedAdminRoute>
  }
/>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
         
export default App;