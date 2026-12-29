
import React, { useEffect, useState } from "react";
import "./App.css";

export default function App() {
  const [jobs, setJobs] = useState([]);
  const [status, setStatus] = useState("loading");
  const [query, setQuery] = useState("");
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [minimum, setMinimum] = useState("0");

  async function loadInternships() {
    setStatus("loading");

    try {
      const response = await fetch("/internships.json");

      if (response.status < 200 || response.status > 299) {
        throw new Error(`HTTP ${response.status}`);
      }

      if (!response.ok) {
  throw new Error(`HTTP ${response.status}`);
}

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Invalid internship data");
      }

      setJobs(data);
      setStatus("ready");
    } catch (error) {
      console.error("Internship loading failed:", error);
      setStatus("error");
    }
  }

  useEffect(() => {
    loadInternships();
  }, []);

  // Filtering and card rendering follow below.
  const filteredJobs = jobs.filter((job) => {
    const search = query.trim().toLowerCase();
    const title = typeof job.title === "string" ? job.title : "";
    const skills = Array.isArray(job.skills) ? job.skills : [];

    const matchesSearch =
      search === "" ||
      title.toLowerCase().includes(search) ||
      skills.some(
        (skill) =>
          typeof skill === "string" &&
          skill.toLowerCase().includes(search)
      );

    const matchesRemote = !remoteOnly || job.remote;

    const stipend =
      typeof job.stipend === "number"
        ? job.stipend
        : Number(job.stipend);
    const minimumStipend = Number(minimum);
    const matchesStipend =
      job.stipend != null &&
      Number.isFinite(stipend) &&
      stipend >= minimumStipend;

    const matchesMinimum =
      minimumStipend === 0 || matchesStipend;

    return matchesSearch && matchesRemote && matchesMinimum;
  });

  function clearFilters() {
    setQuery("");
    setRemoteOnly(false);
    setMinimum("0");
  }

  return (
    <main className="container">
      <header>
        <h1>Raasta Internship Board</h1>
        <p>Find internship opportunities for students.</p>
      </header>

      <section className="filters" aria-label="Internship filters">
        <label htmlFor="search">Search by title or skill</label>
        <input
          id="search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Try React or JavaScript"
        />

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={remoteOnly}
            onChange={(e) => setRemoteOnly(e.target.checked)}
          />
          Remote only
        </label>

        <label htmlFor="minimum">Minimum monthly stipend</label>
        <select
          id="minimum"
          value={minimum}
          onChange={(e) => setMinimum(e.target.value)}
        >
          <option value="0">Any</option>
          <option value="10000">₹10,000</option>
          <option value="15000">₹15,000</option>
        </select>
      </section>

      {status === "loading" && (
        <p role="status">Loading internships...</p>
      )}

      {status === "error" && (
        <div role="alert">
          <p>Could not load internships. Please try again.</p>
          <button onClick={loadInternships}>Try again</button>
        </div>
      )}

      {status === "ready" && (
        <>
          <p aria-live="polite" aria-atomic="true">
            {filteredJobs.length} internships found
          </p>

          {filteredJobs.length === 0 ? (
            <section>
              <p>No internships match your filters.</p>
              <button onClick={clearFilters}>Clear filters</button>
            </section>
          ) : (
            <section className="job-grid" aria-label="Internship results">
              {filteredJobs.map((job) => (
                <article className="job-card" key={job.id ?? job.title}>
                  <h2>{job.title ?? "Untitled internship"}</h2>
                  <p><strong>Company:</strong> {job.company ?? "Not stated"}</p>
                  <p><strong>City:</strong> {job.city ?? "Not stated"}</p>

                  {job.remote && <span className="remote-tag">Remote</span>}

                  <p>
                    <strong>Stipend:</strong>{" "}
                    {job.stipend == null
                      ? "Stipend not stated"
                      : `₹${Number(job.stipend).toLocaleString("en-IN")} a month`}
                  </p>
                </article>
              ))}
            </section>
          )}
        </>
      )}
    </main>
  );
}

