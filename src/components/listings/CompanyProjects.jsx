import React, { useEffect, useState } from "react";
import axios from "axios";
import "../company/CompanyProjects.css";
import { useNavigate } from "react-router-dom";

export default function CompanyProjects({ endpoint }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imageUrls, setImageUrls] = useState({});
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const initialVisible = 4; // Show first 3 projects initially

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const headers = { Authorization: `Bearer ${token}` };
        const res = await axios.get(`http://localhost:8080/${endpoint}`, { headers });
        const projectsData = res.data || [];
        setProjects(projectsData);

        const imgs = {};
        await Promise.all(
          projectsData.map(async (project) => {
            if (project.images?.length > 0) {
              try {
                const resImg = await axios.get(
                  `http://localhost:8080/free-acess/getProjectImage/${project.images[0].id}`,
                  { headers, responseType: "blob" }
                );
                imgs[project.id] = URL.createObjectURL(resImg.data);
              } catch {
                imgs[project.id] = null;
              }
            } else {
              imgs[project.id] = null;
            }
          })
        );
        setImageUrls(imgs);
      } catch (err) {
        console.error("Error loading projects:", err);
        setError(`Failed to load projects. (${err.response?.status || "Network Error"})`);
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchProjects();
    else {
      setError("No authentication token found. Please log in again.");
      setLoading(false);
    }
  }, [endpoint, token]);

  if (loading) return <div className="loading">Loading projects...</div>;
  if (error) return <div className="error">{error}</div>;

  const displayedProjects = projects.slice(0, initialVisible);

  const handleCardClick = (projectId) => {
    navigate(`/singleProject/${projectId}`);
  };

  const handleSeeMoreClick = () => {
    navigate("/all-projects", { state: { projects, imageUrls } });
  };

  return (
    <>
   <div className="projects-row">
  {displayedProjects.map((project) => (
    <div
      key={project.id}
      className="project-card"
      onClick={() => handleCardClick(project.id)}
    >
      {imageUrls[project.id] ? (
        <img
          src={imageUrls[project.id]}
          alt={project.projectName}
          className="project-image"
        />
      ) : (
        <div className="no-image">No Image Available</div>
      )}
      <div className="project-details">
        <h3 className="project-title">{project.projectName}</h3>
        <p><strong>Location:</strong> {project.projectLocation || "N/A"}</p>
        <p><strong>Type:</strong> {project.typeOfProject || "N/A"}</p>
        <p><strong>Pricing:</strong> {project.pricing || "N/A"}</p>
      </div>
    </div>
  ))}

  {projects.length > initialVisible && (
    <div className="see-all-btn" onClick={handleSeeMoreClick}>
      <span>See All</span>
    </div>
  )}
</div>

</>
  );
}
