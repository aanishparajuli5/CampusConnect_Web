import { lazy, Suspense, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout";
import AppShell from "./components/layout/AppShell";
import ProtectedRoute from "./routes/ProtectedRoute";
import GuestRoute from "./routes/GuestRoute";
import RoleRoute from "./routes/RoleRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";
import { api } from "./api/client";

const Home = lazy(() => import("./pages/Home"));
const Terms = lazy(() => import("./pages/Terms"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Events = lazy(() => import("./pages/Events"));
const Discover = lazy(() => import("./pages/Discover"));
const Courses = lazy(() => import("./pages/Courses"));
const Students = lazy(() => import("./pages/Students"));
const Resources = lazy(() => import("./pages/Resources"));
const Messages = lazy(() => import("./pages/Messages"));
const Groups = lazy(() => import("./pages/Groups"));
const Notifications = lazy(() => import("./pages/Notifications"));
const Profile = lazy(() => import("./pages/Profile"));
const Admin = lazy(() => import("./pages/Admin"));
const Unauthorized = lazy(() => import("./pages/Unauthorized"));

export default function App() {
  useEffect(() => {
    api("/health")
      .then((response) => {
        console.log("Server health check:", response);
      })
      .catch((error) => {
        console.error("Error occurred while checking server health:", error);
      });
  }, []);

  return (
    <Suspense
      fallback={
        <p className="p-10 text-center text-sm text-[#5D5C7E]">
          Loading Page...
        </p>
      }
    >
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="terms" element={<Terms />} />
          <Route path="unauthorized" element={<Unauthorized />} />

          <Route element={<GuestRoute />}>
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="events" element={<Events />} />
            <Route path="discover" element={<Discover />} />
            <Route path="courses" element={<Courses />} />
            <Route path="students" element={<Students />} />
            <Route path="resources" element={<Resources />} />
            <Route path="messages" element={<Messages />} />
            <Route path="groups" element={<Groups />} />
            <Route path="groups/:groupId" element={<Groups />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="profile" element={<Profile />} />
          </Route>
        </Route>

        <Route element={<RoleRoute allowedRoles={["admin"]} />}>
          <Route element={<AppShell />}>
            <Route path="admin" element={<Admin />} />
            <Route path="admin/users" element={<Admin />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
