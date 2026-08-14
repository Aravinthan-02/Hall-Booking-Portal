import {
    ArrowLeft,
  } from "lucide-react";
  
  import {
    Link,
  } from "react-router-dom";
  
  import BookingForm from "../components/BookingForm";
  
  export default function BookHall() {
    return (
      <div className="min-h-screen bg-slate-100 py-10 px-4">
        <div className="max-w-3xl mx-auto mb-5">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-slate-600 hover:text-blue-600"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to dashboard
          </Link>
        </div>
  
        <BookingForm />
      </div>
    );
  }