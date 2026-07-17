import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { Layout } from "./components/layout/Layout";
import { ProtectedRoute } from "./components/layout/ProtectedRoute";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import MapPage from "./pages/MapPage";
import SOS from "./pages/SOS";
import Shelters from "./pages/Shelters";
import Volunteers from "./pages/Volunteers";
import Donations from "./pages/Donations";
import MissingPersons from "./pages/MissingPersons";
import ImageAnalysis from "./pages/ImageAnalysis";
import Predictions from "./pages/Predictions";
import AdminDashboard from "./pages/AdminDashboard";
import Analytics from "./pages/Analytics";
import EmergencyKit from "./pages/EmergencyKit";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <>
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Landing />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="map" element={<MapPage />} />
          <Route path="sos" element={<SOS />} />
          <Route path="shelters" element={<Shelters />} />
          <Route path="volunteers" element={<Volunteers />} />
          <Route path="donations" element={<Donations />} />
          <Route path="missing-persons" element={<MissingPersons />} />
          <Route path="image-analysis" element={<ImageAnalysis />} />
          <Route path="predictions" element={<Predictions />} />
          <Route path="emergency-kit" element={<EmergencyKit />} />
          <Route
            path="admin"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="analytics"
            element={
              <ProtectedRoute roles={["admin"]}>
                <Analytics />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
