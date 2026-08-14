import {
    FormEvent,
    useEffect,
    useState,
  } from "react";
  
  import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDocs,
    orderBy,
    query,
    serverTimestamp,
    updateDoc,
  } from "firebase/firestore";
  
  import {
    ArrowLeft,
    Building2,
    CheckCircle2,
    Edit3,
    Plus,
    RefreshCw,
    Trash2,
    XCircle,
  } from "lucide-react";
  
  import {
    Link,
  } from "react-router-dom";
  
  import { db } from "../lib/firebase";
  
  
  interface Hall {
    id: string;
  
    name: string;
  
    capacity: number;
  
    active: boolean;
  
    color: string;
  
    created_at?: unknown;
  }
  
  
  export default function ManageHalls() {
    const [halls, setHalls] =
      useState<Hall[]>([]);
  
    const [loading, setLoading] =
      useState(true);
  
    const [saving, setSaving] =
      useState(false);
  
    const [editingId, setEditingId] =
      useState<string | null>(null);
  
    const [name, setName] =
      useState("");
  
    const [capacity, setCapacity] =
      useState("");
  
    const [color, setColor] =
      useState("#2563eb");
  
    const [error, setError] =
      useState("");
  
    const [success, setSuccess] =
      useState("");
  
  
    /*
     * Fetch halls
     */
    const fetchHalls = async () => {
      try {
        setLoading(true);
  
        const hallsQuery =
          query(
            collection(
              db,
              "halls"
            ),
  
            orderBy(
              "name",
              "asc"
            )
          );
  
        const snapshot =
          await getDocs(
            hallsQuery
          );
  
        const data: Hall[] =
          snapshot.docs.map(
            (document) => ({
              id:
                document.id,
  
              ...(document.data() as Omit<
                Hall,
                "id"
              >),
            })
          );
  
        setHalls(data);
  
      } catch (error) {
        console.error(
          "Error loading halls:",
          error
        );
  
        setError(
          "Unable to load halls."
        );
  
      } finally {
        setLoading(false);
      }
    };
  
  
    useEffect(() => {
      fetchHalls();
    }, []);
  
  
    /*
     * Reset form
     */
    const resetForm = () => {
      setEditingId(null);
  
      setName("");
  
      setCapacity("");
  
      setColor("#2563eb");
    };
  
  
    /*
     * Add / update hall
     */
    const handleSubmit = async (
      e: FormEvent
    ) => {
      e.preventDefault();
  
      setError("");
      setSuccess("");
  
      const capacityNumber =
        parseInt(capacity);
  
      if (!name.trim()) {
        setError(
          "Please enter a hall name."
        );
  
        return;
      }
  
      if (
        isNaN(capacityNumber) ||
        capacityNumber <= 0
      ) {
        setError(
          "Please enter a valid capacity."
        );
  
        return;
      }
  
      try {
        setSaving(true);
  
        /*
         * UPDATE
         */
        if (editingId) {
          await updateDoc(
            doc(
              db,
              "halls",
              editingId
            ),
            {
              name:
                name.trim(),
  
              capacity:
                capacityNumber,
  
              color:
                color,
            }
          );
  
          setSuccess(
            "Hall updated successfully."
          );
        }
  
        /*
         * CREATE
         */
        else {
          await addDoc(
            collection(
              db,
              "halls"
            ),
            {
              name:
                name.trim(),
  
              capacity:
                capacityNumber,
  
              active:
                true,
  
              color:
                color,
  
              created_at:
                serverTimestamp(),
            }
          );
  
          setSuccess(
            "Hall added successfully."
          );
        }
  
        resetForm();
  
        await fetchHalls();
  
      } catch (error) {
        console.error(
          "Error saving hall:",
          error
        );
  
        setError(
          "Unable to save hall."
        );
  
      } finally {
        setSaving(false);
      }
    };
  
  
    /*
     * Edit hall
     */
    const handleEdit = (
      hall: Hall
    ) => {
      setEditingId(
        hall.id
      );
  
      setName(
        hall.name
      );
  
      setCapacity(
        hall.capacity.toString()
      );
  
      setColor(
        hall.color ||
          "#2563eb"
      );
  
      setError("");
      setSuccess("");
  
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    };
  
  
    /*
     * Toggle active/inactive
     */
    const toggleHallStatus =
      async (
        hall: Hall
      ) => {
        try {
          await updateDoc(
            doc(
              db,
              "halls",
              hall.id
            ),
            {
              active:
                !hall.active,
            }
          );
  
          setHalls(
            (previous) =>
              previous.map(
                (item) =>
                  item.id ===
                  hall.id
                    ? {
                        ...item,
  
                        active:
                          !item.active,
                      }
                    : item
              )
          );
  
        } catch (error) {
          console.error(
            "Error changing hall status:",
            error
          );
  
          alert(
            "Unable to update hall status."
          );
        }
      };
  
  
    /*
     * Delete hall
     */
    const handleDelete =
      async (
        hall: Hall
      ) => {
        const confirmed =
          window.confirm(
            `Delete "${hall.name}"?
  
  This will remove the hall from the hall list.
  
  Existing bookings will not be deleted.`
          );
  
        if (!confirmed) {
          return;
        }
  
        try {
          await deleteDoc(
            doc(
              db,
              "halls",
              hall.id
            )
          );
  
          setHalls(
            (previous) =>
              previous.filter(
                (item) =>
                  item.id !==
                  hall.id
              )
          );
  
        } catch (error) {
          console.error(
            "Error deleting hall:",
            error
          );
  
          alert(
            "Unable to delete hall."
          );
        }
      };
  
  
    return (
      <div className="min-h-screen bg-slate-100 px-4 py-8">
  
        <div className="max-w-6xl mx-auto">
  
          {/* BACK */}
  
          <Link
            to="/admin"
            className="inline-flex items-center gap-2 text-slate-600 hover:text-blue-600 mb-7"
          >
            <ArrowLeft className="w-4 h-4" />
  
            Admin Dashboard
          </Link>
  
  
          {/* HEADER */}
  
          <div className="mb-8">
  
            <div className="flex items-center gap-4">
  
              <div className="w-14 h-14 bg-green-600 rounded-2xl flex items-center justify-center">
  
                <Building2 className="w-7 h-7 text-white" />
  
              </div>
  
  
              <div>
  
                <h1 className="text-3xl font-bold text-slate-900">
                  Manage Halls
                </h1>
  
                <p className="text-slate-500 mt-1">
                  Add, edit and control halls available for booking.
                </p>
  
              </div>
  
            </div>
  
          </div>
  
  
          {/* FORM */}
  
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 md:p-8 mb-8">
  
            <div className="flex items-center justify-between mb-6">
  
              <div>
  
                <h2 className="text-xl font-bold text-slate-900">
                  {editingId
                    ? "Edit Hall"
                    : "Add New Hall"
                  }
                </h2>
  
                <p className="text-sm text-slate-500 mt-1">
                  Configure hall name, capacity and display color.
                </p>
  
              </div>
  
              {editingId && (
                <button
                  onClick={
                    resetForm
                  }
                  type="button"
                  className="text-sm text-slate-500 hover:text-slate-900"
                >
                  Cancel edit
                </button>
              )}
  
            </div>
  
  
            {error && (
              <div className="mb-5 bg-red-50 border border-red-200 text-red-700 rounded-xl p-4">
                {error}
              </div>
            )}
  
  
            {success && (
              <div className="mb-5 bg-green-50 border border-green-200 text-green-700 rounded-xl p-4">
                {success}
              </div>
            )}
  
  
            <form
              onSubmit={
                handleSubmit
              }
              className="grid md:grid-cols-3 gap-5"
            >
  
              {/* NAME */}
  
              <div>
  
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Hall Name
                </label>
  
                <input
                  type="text"
                  value={name}
                  onChange={(e) =>
                    setName(
                      e.target.value
                    )
                  }
                  required
                  placeholder="Example: Main Conference Hall"
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-500"
                />
  
              </div>
  
  
              {/* CAPACITY */}
  
              <div>
  
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Capacity
                </label>
  
                <input
                  type="number"
                  value={capacity}
                  onChange={(e) =>
                    setCapacity(
                      e.target.value
                    )
                  }
                  required
                  min="1"
                  placeholder="Example: 50"
                  className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-500"
                />
  
              </div>
  
  
              {/* COLOR */}
  
              <div>
  
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Calendar Color
                </label>
  
                <div className="flex items-center gap-3">
  
                  <input
                    type="color"
                    value={color}
                    onChange={(e) =>
                      setColor(
                        e.target.value
                      )
                    }
                    className="w-14 h-12 border border-slate-300 rounded-xl cursor-pointer"
                  />
  
                  <input
                    type="text"
                    value={color}
                    onChange={(e) =>
                      setColor(
                        e.target.value
                      )
                    }
                    className="flex-1 border border-slate-300 rounded-xl px-4 py-3 outline-none"
                  />
  
                </div>
  
              </div>
  
  
              {/* BUTTON */}
  
              <div className="md:col-span-3">
  
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white rounded-xl px-5 py-3 font-semibold disabled:opacity-50"
                >
  
                  {editingId ? (
                    <Edit3 className="w-4 h-4" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
  
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Hall"
                      : "Add Hall"
                  }
  
                </button>
  
              </div>
  
            </form>
  
          </div>
  
  
          {/* HALL LIST */}
  
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
  
            <div className="px-6 py-5 border-b border-slate-200">
  
              <h2 className="text-xl font-bold text-slate-900">
                Available Halls
              </h2>
  
              <p className="text-sm text-slate-500 mt-1">
                {halls.length} hall
                {halls.length !== 1
                  ? "s"
                  : ""
                }
              </p>
  
            </div>
  
  
            {loading ? (
  
              <div className="py-16 flex justify-center">
  
                <RefreshCw className="w-6 h-6 text-green-600 animate-spin" />
  
              </div>
  
            ) : halls.length ===
              0 ? (
  
              <div className="py-16 text-center">
  
                <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-4" />
  
                <p className="text-slate-500">
                  No halls have been added yet.
                </p>
  
              </div>
  
            ) : (
  
              <div className="overflow-x-auto">
  
                <table className="w-full min-w-[750px]">
  
                  <thead className="bg-slate-50">
  
                    <tr>
  
                      <th className="text-left px-6 py-4 text-xs uppercase tracking-wide text-slate-500">
                        Hall
                      </th>
  
                      <th className="text-left px-6 py-4 text-xs uppercase tracking-wide text-slate-500">
                        Capacity
                      </th>
  
                      <th className="text-left px-6 py-4 text-xs uppercase tracking-wide text-slate-500">
                        Status
                      </th>
  
                      <th className="text-left px-6 py-4 text-xs uppercase tracking-wide text-slate-500">
                        Color
                      </th>
  
                      <th className="text-right px-6 py-4 text-xs uppercase tracking-wide text-slate-500">
                        Actions
                      </th>
  
                    </tr>
  
                  </thead>
  
  
                  <tbody>
  
                    {halls.map(
                      (hall) => (
  
                        <tr
                          key={hall.id}
                          className="border-t border-slate-100"
                        >
  
                          <td className="px-6 py-4">
  
                            <div className="flex items-center gap-3">
  
                              <div
                                className="w-4 h-4 rounded-full"
                                style={{
                                  backgroundColor:
                                    hall.color,
                                }}
                              />
  
                              <span className="font-semibold text-slate-900">
                                {hall.name}
                              </span>
  
                            </div>
  
                          </td>
  
  
                          <td className="px-6 py-4 text-slate-600">
                            {hall.capacity}
                          </td>
  
  
                          <td className="px-6 py-4">
  
                            {hall.active ? (
  
                              <span className="inline-flex items-center gap-1.5 bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
  
                                <CheckCircle2 className="w-3.5 h-3.5" />
  
                                Active
  
                              </span>
  
                            ) : (
  
                              <span className="inline-flex items-center gap-1.5 bg-slate-200 text-slate-600 px-3 py-1 rounded-full text-xs font-semibold">
  
                                <XCircle className="w-3.5 h-3.5" />
  
                                Inactive
  
                              </span>
  
                            )}
  
                          </td>
  
  
                          <td className="px-6 py-4">
  
                            <div className="flex items-center gap-2">
  
                              <div
                                className="w-6 h-6 rounded-md border border-slate-200"
                                style={{
                                  backgroundColor:
                                    hall.color,
                                }}
                              />
  
                              <span className="text-sm text-slate-500">
                                {hall.color}
                              </span>
  
                            </div>
  
                          </td>
  
  
                          <td className="px-6 py-4">
  
                            <div className="flex justify-end gap-2">
  
                              <button
                                onClick={() =>
                                  handleEdit(
                                    hall
                                  )
                                }
                                className="inline-flex items-center gap-1.5 border border-slate-300 px-3 py-2 rounded-lg text-sm hover:bg-slate-50"
                              >
                                <Edit3 className="w-4 h-4" />
  
                                Edit
                              </button>
  
  
                              <button
                                onClick={() =>
                                  toggleHallStatus(
                                    hall
                                  )
                                }
                                className={`px-3 py-2 rounded-lg text-sm font-medium ${
                                  hall.active
                                    ? "bg-orange-100 text-orange-700 hover:bg-orange-200"
                                    : "bg-green-100 text-green-700 hover:bg-green-200"
                                }`}
                              >
                                {hall.active
                                  ? "Disable"
                                  : "Enable"
                                }
                              </button>
  
  
                              <button
                                onClick={() =>
                                  handleDelete(
                                    hall
                                  )
                                }
                                className="inline-flex items-center gap-1.5 bg-red-100 text-red-700 px-3 py-2 rounded-lg text-sm hover:bg-red-200"
                              >
                                <Trash2 className="w-4 h-4" />
  
                                Delete
                              </button>
  
                            </div>
  
                          </td>
  
                        </tr>
  
                      )
                    )}
  
                  </tbody>
  
                </table>
  
              </div>
  
            )}
  
          </div>
  
        </div>
  
      </div>
    );
  }