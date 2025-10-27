import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import NavBar from "../NavBar";
import ListingCards from "./ListingCards";
import { BaseUrl } from "../../api/BaseUrl";
import { Card, Form, Button } from "react-bootstrap";

const AllProfilesPage = () => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const apiEndpoint = params.get("endpoint");
  const heading = params.get("heading");

  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [images, setImages] = useState({});
  const [error, setError] = useState("");

  const [filters, setFilters] = useState({
    username: "",
    location: "",
    experience: "",
    category: "",
  });

  useEffect(() => {
    BaseUrl.get(apiEndpoint)
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setUsers(res.data);
          setFilteredUsers(res.data);
          setError("");
        } else {
          setUsers([]);
          setFilteredUsers([]);
          setError(`No ${heading} found at the moment.`);
        }
      })
      .catch(() => setError("Failed to fetch data."));
  }, [apiEndpoint, heading]);

  // Fetch profile images
  useEffect(() => {
    if (!users.length) return;

    const fetchImages = async () => {
      const map = {};
      await Promise.all(
        users.map(async (user) => {
          try {
            const res = await BaseUrl.get(
              `/free-acess/getProfileImg/${user.id}`,
              { responseType: "blob" }
            );
            map[user.id] = URL.createObjectURL(res.data);
          } catch {
            map[user.id] = null;
          }
        })
      );
      setImages(map);
    };
    fetchImages();
  }, [users]);

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const applyFilters = () => {
    let updated = [...users];

    if (filters.username)
      updated = updated.filter((u) =>
        u.username?.toLowerCase().includes(filters.username.toLowerCase())
      );
    if (filters.location)
      updated = updated.filter((u) =>
        u.location?.toLowerCase().includes(filters.location.toLowerCase())
      );
    if (filters.experience)
      updated = updated.filter(
        (u) => String(u.experience) === filters.experience
      );
    if (filters.category)
      updated = updated.filter((u) =>
        u.category?.toLowerCase().includes(filters.category.toLowerCase())
      );

    setFilteredUsers(updated);
  };

  const handleReset = () => {
    setFilters({
      username: "",
      location: "",
      experience: "",
      category: "",
    });
    setFilteredUsers(users);
  };

  const FilterSidebar = () => (
    <Card className="p-2 shadow-sm rounded-3" style={{ maxHeight: "fit-content" }}>
      <h5 className="fw-bold mb-2">🔍 Filter {heading}</h5>

      <Form.Group className="mb-2">
        <Form.Label>Username</Form.Label>
        <Form.Control
          type="text"
          name="username"
          value={filters.username}
          onChange={handleChange}
          placeholder="Enter username"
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
        <Form.Label>Category</Form.Label>
        <Form.Control
          type="text"
          name="category"
          value={filters.category}
          onChange={handleChange}
          placeholder="Enter category"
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
      <div style={{ paddingTop: "70px" }}>
        <div
          className="all-profiles-container"
          style={{
            display: "flex",
            padding: "2rem",
            gap: "2rem",
          }}
        >
          <div style={{ flex: "0 0 300px" }}>
            <FilterSidebar />
          </div>

          <div style={{ flex: 1 }}>
            {filteredUsers.length > 0 ? (
              <ListingCards
                users={filteredUsers}
                images={images}
                heading={heading}
                showSeeAllButton={false}
                apiEndpoint={apiEndpoint}
              />
            ) : (
              <p>No {heading} found.</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default AllProfilesPage;
