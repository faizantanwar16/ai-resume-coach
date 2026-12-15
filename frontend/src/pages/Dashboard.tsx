import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyResumes, deleteResume } from "../services/resumeService";
import type { SavedResume } from "../types/resume";

const Dashboard = () => {
  const [resumes, setResumes] = useState<SavedResume[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyResumes()
      .then(setResumes)
      .catch(() => setError("Could not load your resumes"))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}"? This can't be undone.`)) return;
    try {
      await deleteResume(id);
      setResumes((prev) => prev.filter((r) => r._id !== id));
    } catch {
      setError("Could not delete that resume");
    }
  };

  if (loading) return <p className="p-6 text-gray-600">Loading your resumes...</p>;

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Resumes</h1>
        <Link
          to="/builder"
          className="bg-blue-600 text-white px-4 py-2 rounded text-sm font-medium hover:bg-blue-700"
        >
          New Resume
        </Link>
      </div>

      {error && <p className="text-red-500">{error}</p>}

      {!error && resumes.length === 0 && (
        <div className="border rounded bg-white p-8 text-center text-gray-600">
          You haven't created a resume yet.{" "}
          <Link to="/builder" className="text-blue-600 hover:underline">
            Build your first one
          </Link>
          .
        </div>
      )}

      {resumes.map((r) => (
        <div
          key={r._id}
          className="flex items-center justify-between border rounded bg-white p-4 hover:border-blue-400"
        >
          <Link to={`/resumes/${r._id}`} className="flex-1">
            <h2 className="font-semibold">{r.title}</h2>
            <p className="text-sm text-gray-500">
              Created {new Date(r.createdAt).toLocaleDateString()}
            </p>
          </Link>
          <div className="flex items-center gap-4">
            {r.jobMatch?.matchScore !== undefined && (
              <span className="text-sm font-medium bg-green-100 text-green-700 px-3 py-1 rounded-full">
                {r.jobMatch.matchScore}% match
              </span>
            )}
            <button
              onClick={() => handleDelete(r._id, r.title)}
              className="text-sm text-red-600 hover:underline"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Dashboard;