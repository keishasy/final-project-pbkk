import { useState } from "react";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";

type LoginFormProps = {
  onAuthSuccess: (token: string, user: any) => void;
  onSwitchToRegister: () => void;
};

const LoginForm: React.FC<LoginFormProps> = ({
  onAuthSuccess,
  onSwitchToRegister,
}) => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await api.post("/auth/login", formData);
      const { access_token, user } = response.data;

      onAuthSuccess(access_token, user);

      if (user && user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/");
      }
    } catch (err: any) {
      console.error("Login Error:", err);
      setError(err.response?.data?.message || "Incorrect email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm mb-6 border border-red-100">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-beauty-dark mb-1">
          Email Address
        </label>
        <div className="relative">
          <Mail className="absolute left-4 top-3.5 text-gray-400 w-5 h-5" />
          <input
            type="email"
            name="email"
            required
            value={formData.email}
            onChange={handleChange}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-beauty-pinkDark focus:ring-1 focus:ring-beauty-pinkDark transition"
            placeholder="name@email.com"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-beauty-dark mb-1">
          Password
        </label>
        <div className="relative">
          <Lock className="absolute left-4 top-3.5 text-gray-400 w-5 h-5" />
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            required
            value={formData.password}
            onChange={handleChange}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-12 pr-12 focus:outline-none focus:border-beauty-pinkDark focus:ring-1 focus:ring-beauty-pinkDark transition"
            placeholder="••••••••"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-3.5 text-gray-400 hover:text-beauty-dark"
          >
            {showPassword ? (
              <EyeOff className="w-5 h-5" />
            ) : (
              <Eye className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-beauty-pinkDark text-white py-3.5 rounded-xl font-bold shadow-lg hover:bg-beauty-dark hover:shadow-xl transition duration-300 disabled:opacity-70 transform hover:-translate-y-0.5"
      >
        {loading ? "Signing in..." : "Log In"}
      </button>

      <div className="mt-8 text-sm text-beauty-gray text-center">
        Don’t have an account?{" "}
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="font-bold text-beauty-pinkDark hover:underline"
        >
          Sign up here
        </button>
      </div>
    </form>
  );
};

export default LoginForm;
