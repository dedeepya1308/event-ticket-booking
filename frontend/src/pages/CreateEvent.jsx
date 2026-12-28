
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createEvent } from "../services/eventService";

function CreateEvent() {
  const navigate = useNavigate();

const [formData, setFormData] = useState({
  name: "",
  venue: "",
  category: "",
  dateTime: "",
  ticketPrice: "",
  totalSeats: "",
});  

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      setLoading(true);

      const eventData = {
        ...formData,
        ticketPrice: Number(formData.ticketPrice),
        totalSeats: Number(formData.totalSeats),
        dateTime: new Date(formData.dateTime).toISOString(),
      };

      await createEvent(eventData);

      setSuccess("Event created successfully!");

      setTimeout(() => {
        navigate("/admin");
      }, 1200);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to create event"
      );
    } finally {
      setLoading(false);
    }
  };

  const fields = [
  { name: "name", label: "Event Name", type: "text" },
  { name: "venue", label: "Venue", type: "text" },
  { name: "category", label: "Category", type: "text" },
  { name: "dateTime", label: "Date and Time", type: "datetime-local" },
  { name: "ticketPrice", label: "Ticket Price (₹)", type: "number" },
  { name: "totalSeats", label: "Total Seats", type: "number" },
];

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-xl bg-white p-8 shadow">
        <h1 className="mb-6 text-3xl font-bold text-gray-900">
          Create New Event
        </h1>

        {error && (
          <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        {success && (
          <p className="mb-4 rounded-lg bg-green-100 p-3 text-green-700">
            {success}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {fields.map((field) => (
            <div key={field.name}>
              <label className="mb-2 block font-medium text-gray-700">
                {field.label}
              </label>

              {field.type === "textarea" ? (
                <textarea
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  required
                  rows="4"
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
              ) : (
                <input
                  type={field.type}
                  name={field.name}
                  value={formData[field.name]}
                  onChange={handleChange}
                  required
                  min={
                    field.type === "number"
                      ? field.name === "totalSeats" ? "1" : "0"
                      : undefined
                  }
                  step="1"
                  className="w-full rounded-lg border border-gray-300 p-3"
                />
              )}
            </div>
          ))}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? "Creating Event..." : "Create Event"}
          </button>
        </form>

        <button
          onClick={() => navigate("/admin")}
          className="mt-4 w-full text-gray-600 hover:text-indigo-600"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}

export default CreateEvent;
