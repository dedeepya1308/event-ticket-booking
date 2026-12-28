
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getAllEvents, updateEvent } from "../services/eventService";

function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    venue: "",
    category: "",
    dateTime: "",
    ticketPrice: "",
    totalSeats: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await getAllEvents();

        const events = Array.isArray(response)
          ? response
          : response.events || [];

        const event = events.find(
          (item) => String(item.id) === String(id)
        );

        if (!event) {
          setError("Event not found");
          return;
        }

        setFormData({
          name: event.name || "",
          venue: event.venue || "",
          category: event.category || "",
          dateTime: event.dateTime
            ? new Date(event.dateTime).toISOString().slice(0, 16)
            : "",
          ticketPrice: event.ticketPrice ?? "",
          totalSeats: event.totalSeats ?? "",
        });
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load event"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setSaving(true);

      const updatedData = {
        name: formData.name.trim(),
        venue: formData.venue.trim(),
        category: formData.category.trim(),
        dateTime: new Date(formData.dateTime).toISOString(),
        ticketPrice: Number(formData.ticketPrice),
        totalSeats: Number(formData.totalSeats),
      };

      await updateEvent(id, updatedData);

      alert("Event updated successfully!");
      navigate("/admin/events");
    } catch (err) {
      setError(
        err.response?.data?.errors
          ?.map((item) => item.message)
          .join(", ") ||
        err.response?.data?.message ||
        "Failed to update event"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="p-8">Loading event...</p>;
  }

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-xl bg-white p-8 shadow">
        <h1 className="mb-6 text-3xl font-bold">
          Edit Event
        </h1>

        {error && (
          <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {[
            { name: "name", label: "Event Name", type: "text" },
            { name: "venue", label: "Venue", type: "text" },
            { name: "category", label: "Category", type: "text" },
            {
              name: "dateTime",
              label: "Date and Time",
              type: "datetime-local",
            },
            {
              name: "ticketPrice",
              label: "Ticket Price (₹)",
              type: "number",
            },
            {
              name: "totalSeats",
              label: "Total Seats",
              type: "number",
            },
          ].map((field) => (
            <div key={field.name}>
              <label className="mb-2 block font-medium">
                {field.label}
              </label>

              <input
                type={field.type}
                name={field.name}
                value={formData[field.name]}
                onChange={handleChange}
                required
                min={
                  field.name === "ticketPrice"
                    ? "0"
                    : field.name === "totalSeats"
                    ? "1"
                    : undefined
                }
                step={field.type === "number" ? "1" : undefined}
                className="w-full rounded-lg border border-gray-300 p-3"
              />
            </div>
          ))}

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>

        <button
          onClick={() => navigate("/admin/events")}
          className="mt-4 w-full text-gray-600 hover:text-indigo-600"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

export default EditEvent;
