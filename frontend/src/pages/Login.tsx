import { useState } from "react";
import axios from "axios";
import { login } from "../services/authService";
import { useAuthStore } from "../store/authStore";
import AuthShell from "../components/AuthShell";
import { btnPrimary, input } from "../utils/ui";

const Login = ({ onSwitchToSignup }: { onSwitchToSignup: () => void }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((state) => state.setAuth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await login(email, password);
      setAuth({ _id: data._id, name: data.name, email: data.email }, data.token);
    } catch (err) {
      const message = axios.isAxiosError(err) ? err.response?.data?.message : undefined;
      setError(message || "Could not log in. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to see your resumes.">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
        <div className="space-y-1.5">
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            className={input}
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="password" className="text-sm font-medium">
            Password
          </label>
          <input
            id="password"
            type="password"
            className={input}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit" disabled={loading} className={`${btnPrimary} w-full`}>
          {loading ? "Logging in..." : "Log in"}
        </button>
        <p className="text-center text-sm text-muted">
          New here?{" "}
          <button
            type="button"
            onClick={onSwitchToSignup}
            className="font-semibold text-accent hover:underline"
          >
            Create an account
          </button>
        </p>
      </form>
    </AuthShell>
  );
};

export default Login;