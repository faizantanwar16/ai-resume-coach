import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ResumeBuilder from "./pages/ResumeBuilder";
// import Dashboard from "./pages/Dashboard";
// import ResumeDetail from "./pages/ResumeDetail";
// import BulletRewriter from "./pages/BulletRewriter";
// import AppLayout from "./layouts/AppLayout";
import Dashboard from "./pages/Dashboard";
import ResumeDetail from "./pages/ResumeDetail";
import BulletRewriter from "./pages/BulletRewriter";
import AppLayout from "./layouts/AppLayout";  
import { useAuthStore } from "./store/authStore";

function LoginPage() {
  const navigate = useNavigate();
  return <Login onSwitchToSignup={() => navigate("/signup")} />;
}

function SignupPage() {
  const navigate = useNavigate();
  return <Signup onSwitchToLogin={() => navigate("/login")} />;
}

function App() {
  const user = useAuthStore((state) => state.user);

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />}
      />
      <Route
        path="/signup"
        element={user ? <Navigate to="/dashboard" replace /> : <SignupPage />}
      />

      <Route element={user ? <AppLayout /> : <Navigate to="/login" replace />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/builder" element={<ResumeBuilder />} />
        <Route path="/resumes/:id" element={<ResumeDetail />} />
        <Route path="/bullet-rewriter" element={<BulletRewriter />} />
      </Route>

      <Route
        path="*"
        element={<Navigate to={user ? "/dashboard" : "/login"} replace />}
      />
    </Routes>
  );
}

export default App;