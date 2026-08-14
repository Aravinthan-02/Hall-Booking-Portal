import {
    FormEvent,
    useState,
  } from "react";
  
  import {
    createUserWithEmailAndPassword,
  } from "firebase/auth";
  
  import {
    doc,
    setDoc,
    serverTimestamp,
  } from "firebase/firestore";
  
  import {
    Link,
    useNavigate,
  } from "react-router-dom";
  
  import {
    Building2,
    Eye,
    EyeOff,
    UserPlus,
  } from "lucide-react";
  
  import {
    auth,
    db,
  } from "../lib/firebase";
  
  export default function Register() {
    const navigate = useNavigate();
  
    const [name, setName] = useState("");
    const [team, setTeam] = useState("");
    const [email, setEmail] = useState("");
  
    const [password, setPassword] =
      useState("");
  
    const [confirmPassword, setConfirmPassword] =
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
  
      if (password.length < 6) {
        setError(
          "Password must contain at least 6 characters."
        );
        return;
      }
  
      if (password !== confirmPassword) {
        setError(
          "Passwords do not match."
        );
        return;
      }
  
      try {
        setLoading(true);
  
        const credential =
          await createUserWithEmailAndPassword(
            auth,
            email,
            password
          );
  
        const user = credential.user;
  
        await setDoc(
          doc(db, "users", user.uid),
          {
            uid: user.uid,
  
            name: name.trim(),
  
            email: user.email,
  
            team: team.trim(),
  
            role: "user",
  
            created_at: serverTimestamp(),
          }
        );
  
        navigate("/dashboard");
      } catch (error: any) {
        console.error(error);
  
        if (
          error.code ===
          "auth/email-already-in-use"
        ) {
          setError(
            "An account already exists with this email address."
          );
        } else if (
          error.code ===
          "auth/invalid-email"
        ) {
          setError(
            "Please enter a valid email address."
          );
        } else if (
          error.code ===
          "auth/weak-password"
        ) {
          setError(
            "Please use a stronger password."
          );
        } else {
          setError(
            "Unable to create account. Please try again."
          );
        }
      } finally {
        setLoading(false);
      }
    };
  
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Building2 className="w-8 h-8 text-white" />
            </div>
  
            <h1 className="text-3xl font-bold text-slate-900">
              Hall Booking Portal
            </h1>
  
            <p className="text-slate-500 mt-2">
              Create your employee account
            </p>
          </div>
  
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl shadow-xl p-8 space-y-5"
          >
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Employee Name
              </label>
  
              <input
                type="text"
                value={name}
                onChange={(e) =>
                  setName(e.target.value)
                }
                required
                placeholder="Enter your name"
                className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
  
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Team / Department
              </label>
  
              <input
                type="text"
                value={team}
                onChange={(e) =>
                  setTeam(e.target.value)
                }
                required
                placeholder="Example: Engineering"
                className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
  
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
                  placeholder="Minimum 6 characters"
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
  
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Confirm Password
              </label>
  
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) =>
                  setConfirmPassword(
                    e.target.value
                  )
                }
                required
                placeholder="Re-enter password"
                className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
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
              <UserPlus className="w-5 h-5" />
  
              {loading
                ? "Creating account..."
                : "Create Account"}
            </button>
  
            <p className="text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-blue-600 font-semibold hover:underline"
              >
                Login
              </Link>
            </p>
          </form>
        </div>
      </div>
    );
  }