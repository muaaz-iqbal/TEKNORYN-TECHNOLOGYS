"use client";
import { useState } from "react";
import Link from "next/link";
import { Search, ArrowUpRight } from "lucide-react";
import { projects } from "@/lib/content";
import { ProjectPreview } from "./project-preview";
export function WorkGallery() {
  const [filter, setFilter] = useState("All projects");
  const [query, setQuery] = useState("");
  const filtered = projects.filter(
    (p) =>
      (filter === "All projects" || p.category === filter) &&
      `${p.name} ${p.description} ${p.category}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <>
      <div className="gallery-tools">
        <div className="filter-tabs" aria-label="Filter projects">
          {["All projects", "Web Apps", "AI & Automation", "Websites"].map(
            (f) => (
              <button
                key={f}
                aria-pressed={filter === f}
                className={filter === f ? "active" : ""}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ),
          )}
        </div>
        <label className="search-field">
          <Search size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search concepts"
            aria-label="Search concepts"
          />
        </label>
      </div>
      <p className="result-count" role="status">
        {filtered.length} concept{" "}
        {filtered.length === 1 ? "project" : "projects"}
      </p>
      <div className="project-grid">
        {filtered.map((p) => (
          <Link key={p.slug} href={`/work/${p.slug}`} className="project-card">
            <ProjectPreview kind={p.color} compact />
            <div className="project-card-body">
              <div>
                <span className="project-category">
                  {p.category} · Concept project
                </span>
                <h3>{p.name}</h3>
              </div>
              <ArrowUpRight size={20} />
            </div>
            <p>{p.description}</p>
          </Link>
        ))}
      </div>
      {!filtered.length && (
        <div className="empty-state">
          <Search />
          <h2>No concepts match that search.</h2>
          <p>Try a different term, or clear the filters.</p>
          <button
            className="button button-secondary"
            onClick={() => {
              setQuery("");
              setFilter("All projects");
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </>
  );
}
