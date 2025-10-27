import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import NavBar from "../NavBar";
import CompanyListing from "./CompanyListing";
import { BaseUrl } from "../../api/BaseUrl";
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Offcanvas,
} from "react-bootstrap";

const AllCompaniesPage = () => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const apiEndpoint = params.get("endpoint");
  const heading = params.get("heading");

  const [companies, setCompanies] = useState([]);
  const [filteredCompanies, setFilteredCompanies] = useState([]);
  const [filters, setFilters] = useState({
    name: "",
    location: "",
    experience: "",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [error, setError] = useState("");

  // 🟢 Fetch company data
  useEffect(() => {
    if (!apiEndpoint) return;

    BaseUrl.get(apiEndpoint)
      .then((res) => {
        setCompanies(res.data);
        setFilteredCompanies(res.data);
      })
      .catch((err) => {
        console.error("Error fetching companies:", err);
        setError("Failed to fetch companies.");
      });
  }, [apiEndpoint]);

  // 🟢 Handle Filter Input
  const handleChange = (e) =>
    setFilters({ ...filters, [e.target.name]: e.target.value });

  // 🟢 Apply Filters
  const applyFilters = () => {
    let updated = [...companies];

    if (filters.name)
      updated = updated.filter((c) =>
        c.companyName?.toLowerCase().includes(filters.name.toLowerCase())
      );

    if (filters.location)
      updated = updated.filter((c) =>
        c.location?.toLowerCase().includes(filters.location.toLowerCase())
      );

    if (filters.experience)
      updated = updated.filter(
        (c) =>
          String(c.experience || "")
            .toLowerCase()
            .includes(filters.experience.toLowerCase())
      );

    setFilteredCompanies(updated);
    setShowFilters(false);
  };

  // 🟢 Reset Filters
  const handleReset = () => {
    const reset = { name: "", location: "", experience: "" };
    setFilters(reset);
    setFilteredCompanies(companies);
  };

  // 🧱 Filter Sidebar
  const FilterSidebar = () => (
    <Card
      className="p-4 shadow-sm rounded-3"
      style={{
        width: "100%",
        maxWidth: "420px",
        margin: "0 auto",
        backgroundColor: "#f8f9fa",
      }}
    >
      <h5 className="fw-bold mb-3">🔍 Filter Companies</h5>

      <Form.Group className="mb-3">
        <Form.Label>Company Name</Form.Label>
        <Form.Control
          type="text"
          name="name"
          value={filters.name}
          onChange={handleChange}
          placeholder="Enter company name"
        />
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Location</Form.Label>
        <Form.Control
          type="text"
          name="location"
          value={filters.location}
          onChange={handleChange}
          placeholder="Enter location"
        />
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Experience</Form.Label>
        <Form.Control
          type="text"
          name="experience"
          value={filters.experience}
          onChange={handleChange}
          placeholder="Enter experience (e.g. 2 years)"
        />
      </Form.Group>

      <div className="d-flex justify-content-between">
        <Button variant="primary" onClick={applyFilters}>
          Apply
        </Button>
        <Button variant="outline-secondary" onClick={handleReset}>
          Reset
        </Button>
      </div>
    </Card>
  );

  return (
    <>
      <NavBar />
      <Container fluid className="my-4 px-3">
        {/* Mobile Filter Button */}
        <div className="d-md-none text-left" style={{ marginTop: "70px" }}>
          <Button variant="primary" onClick={() => setShowFilters(true)}>
            Filters
          </Button>
        </div>

        <h2
          style={{
            textAlign: "center",
            fontSize: "26px",
            fontWeight: "700",
            marginBottom: "30px",
          }}
        >
          All {heading}
        </h2>

        <Row className="g-4">
          {/* Sidebar Filter (Desktop) */}
          <Col
            lg={5}
            md={5}
            className="d-none d-md-block"
            style={{ maxWidth: "420px" }}
          >
            <FilterSidebar />
          </Col>

          {/* Offcanvas Filter (Mobile) */}
          <Offcanvas
            show={showFilters}
            onHide={() => setShowFilters(false)}
            placement="start"
            className="d-md-none"
            style={{ width: "85%" }}
          >
            <Offcanvas.Header closeButton>
              <Offcanvas.Title>Filter Companies</Offcanvas.Title>
            </Offcanvas.Header>
            <Offcanvas.Body>
              <FilterSidebar />
            </Offcanvas.Body>
          </Offcanvas>

          {/* Company Listing */}
          <Col lg={7} md={7}>
            {error && <p className="text-danger text-center">{error}</p>}
            <CompanyListing
              apiEndpoint={apiEndpoint}
              heading={heading}
              showSeeAllButton={false}
              companies={filteredCompanies} // ✅ pass filtered companies
            />
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default AllCompaniesPage;
