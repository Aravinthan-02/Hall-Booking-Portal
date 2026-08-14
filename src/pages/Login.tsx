import {
    FormEvent,
    useState,
  } from "react";
  
  import {
    signInWithEmailAndPassword,
  } from "firebase/auth";
  
  import {
    Link,
    useNavigate,
  } from "react-router-dom";
  
  import {
    Building2,
    Eye,
    EyeOff,
    LogIn,
  } from "lucide-react";
  
  import { auth } from "../lib/firebase";
  
  export default function Login() {
    const navigate = useNavigate();
  
    const [email, setEmail] =
      useState("");
  
    const [password, setPassword] =
      useState("");
  
    const [showPassword, setShowPassword] =
      useState(false);
  
    const [loading, setLoading] =
      useState(false);
  
    const [error, setError] =
      useState("");
  
    const handleSubmit = async (
      e: FormEvent
    ) => {
      e.preventDefault();
  
      setError("");
  
      try {
        setLoading(true);
  
        await signInWithEmailAndPassword(
          auth,
          email,
          password
        );
  
        navigate("/dashboard");
      } catch (error: any) {
        console.error(error);
  
        if (
          error.code ===
            "auth/invalid-credential" ||
          error.code ===
            "auth/wrong-password" ||
          error.code ===
            "auth/user-not-found"
        ) {
          setError(
            "Invalid email or password."
          );
        } else {
          setError(
            "Unable to login. Please try again."
          );
        }
      } finally {
        setLoading(false);
      }
    };
  
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Building2 className="w-8 h-8 text-white" />
            </div>
  
            <h1 className="text-3xl font-bold text-slate-900">
              Hall Booking Portal
            </h1>
  
            <p className="text-slate-500 mt-2">
              Sign in to reserve company spaces
            </p>
          </div>
  
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl shadow-xl p-8 space-y-5"
          >
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Company Email
              </label>
  
              <input
                type="email"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                required
                placeholder="name@company.com"
                className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
  
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Password
              </label>
  
              <div className="relative">
                <input
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={password}
                  onChange={(e) =>
                    setPassword(
                      e.target.value
                    )
                  }
                  required
                  placeholder="Enter your password"
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 pr-12 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
  
                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(
                      !showPassword
                    )
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
  
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm">
                {error}
              </div>
            )}
  
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl px-4 py-3 flex items-center justify-center gap-2 transition disabled:opacity-60"
            >
              <LogIn className="w-5 h-5" />
  
              {loading
                ? "Signing in..."
                : "Login"}
            </button>
  
            <p className="text-center text-sm text-slate-500">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="text-blue-600 font-semibold hover:underline"
              >
                Register
              </Link>
            </p>
          </form>
        </div>
      </div>
    );
  }