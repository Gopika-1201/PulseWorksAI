import {
  BrowserRouter,
  Navigate,
  Route,
  Routes
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Tasks from "./components/Tasks";
import Login from "./pages/Login";
import TaskForm from "./pages/TaskForm";
import Analyze from "./pages/Analyze";
import ProtectedRoute from "./components/ProtectedRoute";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import Admin from "./pages/Admin";
import { SocketProvider } from "./contexts/SocketContext.jsx";

function Workspace() {
  return (
    <div className="layout">
      <Sidebar />

      <div className="main-content">
        <Navbar />

        <main className="page-content">
          <Routes>
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/tasks/new" element={<TaskForm />} />
            <Route path="/analyze" element={<Analyze />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<Navigate to="/tasks" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <SocketProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route path="/login" element={<Login />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/*" element={<Workspace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SocketProvider>
  );
}