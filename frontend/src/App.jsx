
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Tasks from "./components/Tasks";

import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";

const App = () => {
  return (
    <BrowserRouter>
      <div className="layout">

        <Sidebar />

        <div className="main-content">
          <Navbar />

          <div className="page-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/tasks" element={<Tasks />} />
              <Route path="/users" element={<Users />} />
            </Routes>
          </div>

        </div>
      </div>
    </BrowserRouter>
  );
};

export default App;
