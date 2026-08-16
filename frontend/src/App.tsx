import { useState } from "react";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ResumeBuilder from "./pages/ResumeBuilder";
import { useAuthStore } from "./store/authStore";

function App() {
  const [showSignup, setShowSignup] = useState(false);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  if (user) {
    return (
      <div>
        <div className="flex justify-between items-center p-4 border-b bg-white">
          <h1 className="font-bold">AI Resume Coach</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{user.name}</span>
            <button onClick={logout} className="text-sm text-red-600 hover:underline">
              Logout
            </button>
          </div>
        </div>
        <ResumeBuilder />
      </div>
    );
  }

  return showSignup ? (
    <Signup onSwitchToLogin={() => setShowSignup(false)} />
  ) : (
    <Login onSwitchToSignup={() => setShowSignup(true)} />
  );
}

export default App;