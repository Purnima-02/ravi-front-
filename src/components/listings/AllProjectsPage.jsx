import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../company/CompanyProjects.css";
import NavBar from "../NavBar";
import { Card, Form, Button } from "react-bootstrap";

export default function AllProjectsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { projects = [], imageUrls = {} } = location.state || {};

  const [filteredProjects, setFilteredProjects] = useState(projects);
  const [filters, setFilters] = useState({
    name: "",
    companyName: "",
    location: "",
    experience: "",
    projectName: "",
  });

  useEffect(() => {
    setFilteredProjects(projects);
  }, [projects]);

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const applyFilters = () => {
    let updated = [...projects];

    if (filters.name)
      updated = updated.filter((p) =>
        p.ownerName?.toLowerCase().includes(filters.name.toLowerCase())
      );
    if (filters.companyName)
      updated = updated.filter((p) =>
        p.companyName?.toLowerCase().includes(filters.companyName.toLowerCase())
      );
    if (filters.location)
      updated = updated.filter((p) =>
        p.projectLocation?.toLowerCase().includes(filters.location.toLowerCase())
      );
    if (filters.experience)
      updated = updated.filter((p) => String(p.experience) === filters.experience);
    if (filters.projectName)
      updated = updated.filter((p) =>
        p.projectName?.toLowerCase().includes(filters.projectName.toLowerCase())
      );

    setFilteredProjects(updated);
  };

  const handleReset = () => {
    setFilters({
      name: "",
      companyName: "",
      location: "",
      experience: "",
      projectName: "",
    });
    setFilteredProjects(projects);
  };

  const handleCardClick = (id) => {
    navigate(`/singleProject/${id}`);
  };

  // 🧱 Filter Sidebar Component
  const FilterSidebar = () => (
    <Card className="p-2 shadow-sm rounded-3" style={{ maxHeight: "fit-content" }}>
      <h5 className="fw-bold mb-2">🔍 Filter Projects</h5>

      <Form.Group className="mb-2">
        <Form.Label>Owner Name</Form.Label>
        <Form.Control
          type="text"
          name="name"
          value={filters.name}
          onChange={handleChange}
          placeholder="Enter owner name"
        />
      </Form.Group>

      <Form.Group className="mb-2">
        <Form.Label>Company Name</Form.Label>
        <Form.Control
          type="text"
          name="companyName"
          value={filters.companyName}
          onChange={handleChange}
          placeholder="Enter company name"
        />
      </Form.Group>

      <Form.Group className="mb-2">
        <Form.Label>Location</Form.Label>
        <Form.Control
          type="text"
          name="location"
          value={filters.location}
          onChange={handleChange}
          placeholder="Enter location"
        />
      </Form.Group>

      <Form.Group className="mb-2">
        <Form.Label>Experience</Form.Label>
        <Form.Control
          type="number"
          name="experience"
          value={filters.experience}
          onChange={handleChange}
          placeholder="Experience in years"
        />
      </Form.Group>

      <Form.Group className="mb-2">
        <Form.Label>Project Name</Form.Label>
        <Form.Control
          type="text"
          name="projectName"
          value={filters.projectName}
          onChange={handleChange}
          placeholder="Enter project name"
        />
      </Form.Group>

      <div className="d-flex justify-content-between">
        <Button variant="primary" size="sm" onClick={applyFilters}>
          Apply
        </Button>
        <Button variant="outline-secondary" size="sm" onClick={handleReset}>
          Reset
        </Button>
      </div>
    </Card>
  );

  return (
    <>
      <NavBar />
      {/* Add top padding to avoid navbar overlap */}
      <div style={{ paddingTop: "70px" }}>
        <div
          className="all-projects-container"
          style={{
            display: "flex",
            padding: "2rem",
            gap: "2rem",
          }}
        >
          {/* Sidebar permanently on the left */}
          <div style={{ flex: "0 0 300px" }}>
            <FilterSidebar />
          </div>

          {/* Projects Grid */}
          <div
            style={{
              flex: 1,
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)", // 2 cards per row
              gap: "1.5rem",
            }}
          >
            {filteredProjects.length > 0 ? (
              filteredProjects.map((project) => (
                <div
                  key={project.id}
                  className="project-card shadow-sm rounded-3"
                  onClick={() => handleCardClick(project.id)}
                  style={{
                    cursor: "pointer",
                    overflow: "hidden",
                    transition: "transform 0.2s",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.02)")}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
                >
                  {imageUrls[project.id] ? (
                    <img
                      src={imageUrls[project.id]}
                      alt={project.projectName}
                      className="project-image"
                      style={{ width: "100%", height: "200px", objectFit: "cover" }}
                    />
                  ) : (
                    <div
                      className="no-image d-flex align-items-center justify-content-center"
                      style={{ height: "200px", backgroundColor: "#f0f0f0" }}
                    >
                      No Image Available
                    </div>
                  )}
                  <div className="p-3">
                    <h5 className="fw-semibold mb-2">{project.projectName}</h5>
                    <p className="mb-1">
                      <strong>Owner:</strong> {project.ownerName || "N/A"}
                    </p>
                    <p className="mb-1">
                      <strong>Company:</strong> {project.companyName || "N/A"}
                    </p>
                    <p className="mb-1">
                      <strong>Location:</strong> {project.projectLocation || "N/A"}
                    </p>
                    <p className="mb-1">
                      <strong>Type:</strong> {project.typeOfProject || "N/A"}
                    </p>
                    <p className="mb-0">
                      <strong>Pricing:</strong> {project.pricing || "N/A"}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p>No projects found.</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
