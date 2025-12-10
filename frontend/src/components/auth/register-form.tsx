import { useState } from "react";
import { User, Mail, Lock, Eye, EyeOff } from "lucide-react";
import api from "../../api/axios"; // Pastikan path ini benar!
import { useNavigate } from "react-router-dom";

type RegisterFormProps = {
  onAuthSuccess: (token: string, user: any) => void;
  onSwitchToLogin: () => void;
};

const RegisterForm: React.FC<RegisterFormProps> = ({
  onAuthSuccess,
  onSwitchToLogin,
}) => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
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

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      setLoading(false);
      return;
    }

    try {
      await api.post("/auth/register", formData);

      const loginResponse = await api.post("/auth/login", {
        email: formData.email,
        password: formData.password,
      });
      const { access_token, user } = loginResponse.data;

      onAuthSuccess(access_token, user);
      navigate("/");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Registration or automatic login failed. This email may already be in use."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm mb-6 border border-red-100">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-beauty-dark mb-1">
          Full Name
        </label>
        <div className="relative">
          <User className="absolute left-4 top-3.5 text-gray-400 w-5 h-5" />
          <input
            type="text"
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
            className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-beauty-pinkDark focus:ring-1 focus:ring-beauty-pinkDark transition"
            placeholder="Your full name"
          />
        </div>
      </div>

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
        <p className="text-xs text-gray-400 mt-1 ml-1">At least 6 characters</p>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-beauty-pinkDark text-white py-3.5 rounded-xl font-bold shadow-lg hover:bg-beauty-dark hover:shadow-xl transition duration-300 mt-2 disabled:opacity-70 transform hover:-translate-y-0.5"
      >
        {loading ? "Registering..." : "Create Account"}
      </button>

      <div className="mt-8 text-sm text-beauty-gray text-center">
        Already have an account?{" "}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="font-bold text-beauty-pinkDark hover:underline"
        >
          Sign in here
        </button>
      </div>
    </form>
  );
};

export default RegisterForm;
