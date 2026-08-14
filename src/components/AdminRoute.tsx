import {
    Navigate,
  } from "react-router-dom";
  
  import {
    ReactNode,
  } from "react";
  
  import {
    useAuth,
  } from "../context/AuthContext";
  
  export default function AdminRoute({
    children,
  }: {
    children: ReactNode;
  }) {
    const {
      user,
      isAdmin,
      loading,
    } = useAuth();
  
    if (loading) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100">
          <p className="text-slate-600">
            Loading...
          </p>
        </div>
      );
    }
  
    if (!user) {
      return (
        <Navigate
          to="/login"
          replace
        />
      );
    }
  
    if (!isAdmin) {
      return (
        <Navigate
          to="/dashboard"
          replace
        />
      );
    }
  
    return <>{children}</>;
  }