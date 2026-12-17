import { useState } from "react";
import { loginUser, getCurrentUser } from "../api/authApi";

function Login() {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      await loginUser(form);

      // Fetch the actual logged-in user's details
      const response = await getCurrentUser();
      const user = response.data;

      setMessage("Login successful!");

      // Redirect according to the user's role
      if (user.role === "REVIEWER") {
        window.location.href = "/reviewer-dashboard";
      } else if (user.role === "ADMIN") {
        window.location.href = "/admin-dashboard";
      } else {
        window.location.href = "/dashboard";
      }

    } catch (error) {
      console.error("LOGIN ERROR:", error);

      setMessage(
        error.response?.data?.message ||
        "Login failed. Check your details."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Approval Workflow</h1>
        <h2>Login</h2>

        <input
          type="email"
          name="email"
          placeholder="Email address"
          value={form.email}
          onChange={handleChange}
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        {message && <p>{message}</p>}

        <p>
          Don't have an account? <a href="/register">Register</a>
        </p>
      </form>
    </div>
  );
}

export default Login;