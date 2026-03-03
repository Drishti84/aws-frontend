import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../Navbar";
import "./dashboard.css";

const API_BASE_URL = "http://localhost:3002";

const extractOwnerId = (repo) => {
  const raw =
    repo?.ownerId ??
    repo?.owner ??
    repo?.userId ??
    repo?.createdBy ??
    repo?.creator ??
    repo?.user?._id ??
    repo?.owner?._id;

  if (!raw) return "";
  if (typeof raw === "string") return raw;
  if (typeof raw === "object" && raw.$oid) return String(raw.$oid);
  if (typeof raw === "object" && raw._id) return String(raw._id);
  return String(raw);
};

const readCurrentUserId = () => {
  const stored = localStorage.getItem("userId");
  if (!stored) return "";

  try {
    const parsed = JSON.parse(stored);
    if (typeof parsed === "string") return parsed;
    if (parsed && typeof parsed === "object" && parsed.id) return String(parsed.id);
  } catch (_) {}

  return String(stored);
};

const parseResponse = async (response) => {
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) return response.json();
  const text = await response.text();
  return { message: text || `HTTP ${response.status}` };
};

const Dashboard = () => {
  const [repositories, setRepositories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const currentUserId = useMemo(() => readCurrentUserId(), []);

  useEffect(() => {
    const fetchAllRepositories = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await fetch(`${API_BASE_URL}/repo/all`);
        const body = await parseResponse(response);
        if (!response.ok) throw new Error(body?.message || `HTTP ${response.status}`);
        setRepositories(Array.isArray(body) ? body : []);
      } catch (err) {
        console.error("Error while fetching repositories:", err);
        setError(err?.message || "Failed to load repositories");
      } finally {
        setLoading(false);
      }
    };

    fetchAllRepositories();
  }, []);

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const matchesSearch = (repo) => {
    if (!normalizedSearch) return true;
    const name = (repo?.name || "").toLowerCase();
    const description = (repo?.description || "").toLowerCase();
    return name.includes(normalizedSearch) || description.includes(normalizedSearch);
  };

  const myRepositories = useMemo(() => {
    if (!currentUserId) return [];
    return repositories.filter(
      (repo) => extractOwnerId(repo) === currentUserId && matchesSearch(repo)
    );
  }, [repositories, currentUserId, normalizedSearch]);

  const suggestedRepositories = useMemo(() => {
    if (!currentUserId) return repositories.filter(matchesSearch);
    return repositories.filter(
      (repo) => extractOwnerId(repo) !== currentUserId && matchesSearch(repo)
    );
  }, [repositories, currentUserId, normalizedSearch]);

  const renderRepoList = (items) => {
    if (!items.length) return <p>No repositories found.</p>;
    return (
      <ul>
        {items.map((repo) => {
          const id = repo?._id || repo?.id || repo?.name;
          const name = repo?.name || "Untitled repository";
          const description = repo?.description || "No description";
          return (
            <li key={String(id)}>
              <strong>{name}</strong>
              <p>{description}</p>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <>
      <Navbar />
      <div className="dashboard-wrapper dashboard-with-navbar">
        <div className="dashboard-header">
          <h2>Dashboard</h2>
          <Link to="/profile">Profile</Link>
        </div>

        <div className="dashboard-search">
          <input
            type="text"
            placeholder="Search repositories by name or description"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {loading && <p>Loading repositories...</p>}
        {error && <p>{error}</p>}

        {!loading && !error && (
          <div className="dashboard-sections">
            <section>
              <h3>Your repositories</h3>
              {renderRepoList(myRepositories)}
            </section>
            <section>
              <h3>Suggested repositories</h3>
              {renderRepoList(suggestedRepositories)}
            </section>
          </div>
        )}
      </div>
    </>
  );
};

export default Dashboard;
