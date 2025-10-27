import React, { useEffect, useState } from "react";
import { BaseUrl } from "../../api/BaseUrl";
import DefaultProfile from "../../assets/Default_profile_picture.jpeg";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

const CompanyListing = ({
  apiEndpoint,
  heading,
  showSeeAllButton = true,
  companies,
}) => {
  const [users, setUsers] = useState([]);
  const [logo, setLogo] = useState({});
  const [wallPaper, setWallPaper] = useState({});
  const [error, setError] = useState("");
  const nav = useNavigate();

  // ✅ Handle company data
  useEffect(() => {
    // If parent sends filtered companies, use them directly
    if (Array.isArray(companies)) {
      setUsers(companies);
      if (companies.length === 0) {
        setError(`No ${heading} found at the moment.`);
      } else {
        setError("");
      }
      return;
    }

    // Otherwise, fetch from API
    if (apiEndpoint) {
      BaseUrl.get(apiEndpoint)
        .then((res) => {
          const data = Array.isArray(res.data) ? res.data : [];
          setUsers(data);
          setError(
            data.length > 0 ? "" : `No ${heading} found at the moment.`
          );
        })
        .catch(() => setError("Failed to fetch data."));
    }
  }, [companies, apiEndpoint, heading]);

  // ✅ Fetch logos and wallpapers only when users change
  useEffect(() => {
    if (!users.length) return;

    const fetchImages = async () => {
      const logoMap = {};
      const wallMap = {};

      await Promise.all(
        users.map(async (user) => {
          try {
            const [logoRes, wallRes] = await Promise.all([
              BaseUrl.get(`/free-acess/getLogo/${user.id}`, {
                responseType: "blob",
              }).catch(() => null),
              BaseUrl.get(`/free-acess/getWallPaper/${user.id}`, {
                responseType: "blob",
              }).catch(() => null),
            ]);

            logoMap[user.id] = logoRes
              ? URL.createObjectURL(logoRes.data)
              : DefaultProfile;
            wallMap[user.id] = wallRes
              ? URL.createObjectURL(wallRes.data)
              : DefaultProfile;
          } catch {
            logoMap[user.id] = DefaultProfile;
            wallMap[user.id] = DefaultProfile;
          }
        })
      );

      setLogo(logoMap);
      setWallPaper(wallMap);
    };

    fetchImages();
  }, [users]);

  const displayUsers = showSeeAllButton ? users.slice(0, 3) : users;

  return (
    <div className="listing-cards-wrapper" style={{ padding: "20px" }}>
      {error ? (
        <div
          style={{
            padding: "40px",
            backgroundColor: "#f9f9f9",
            borderRadius: "10px",
            boxShadow: "0 4px 10px rgba(0,0,0,0.05)",
            color: "#555",
            fontSize: "16px",
          }}
        >
          ⚠️ {error}
        </div>
      ) : (
        <>
          <h3 className="mb-4" style={{ fontSize: "22px", fontWeight: 600 }}>
            Meet our {heading}
          </h3>

          <div
            className="d-flex flex-wrap gap-4"
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "flex-start",
              gap: "20px",
            }}
          >
            {displayUsers.map((user) => (
              <div
                key={user.id}
                className="listing-card hover-card p-3 rounded-3 shadow"
                style={{
                  width: "250px",
                  cursor: "pointer",
                  backgroundColor: "rgba(255,255,255,0.05)",
                  backdropFilter: "blur(5px)",
                }}
                onClick={() => nav(`/companyprofile?userid=${user.id}`)}
              >
                <div
                  className="d-flex justify-content-center mb-2"
                  style={{ flexDirection: "column", position: "relative" }}
                >
                  <img
                    src={wallPaper[user.id] || DefaultProfile}
                    alt={user.name}
                    style={{
                      width: "100%",
                      height: "100px",
                      objectFit: "cover",
                      border: "2px solid #eee",
                    }}
                    onError={(e) => (e.target.src = DefaultProfile)}
                  />
                  <img
                    src={logo[user.id] || DefaultProfile}
                    alt={user.name}
                    style={{
                      width: "80px",
                      height: "80px",
                      borderRadius: "50%",
                      objectFit: "cover",
                      border: "2px solid #eee",
                      position: "absolute",
                      bottom: "-40px",
                      right: "10px",
                      backgroundColor: "#fff",
                      zIndex: 1,
                    }}
                    onError={(e) => (e.target.src = DefaultProfile)}
                  />
                </div>
                <div style={{ marginTop: "30px" }}>
                  <h5 className="text-left mb-1">{user.username}</h5>
                  <p className="text-left mb-1">
                    Experience: {user.experience || 0} yrs
                  </p>
                  <p className="text-left mb-2">Deals: {user.deals || 0}</p>
                  <p className="text-left mb-2">
                    Category: {user.category || "N/A"}
                  </p>
                </div>
                <button
                  className="custom-blue-btn w-100"
                  style={{ marginTop: "5px" }}
                  onClick={(e) => {
                    e.stopPropagation();
                    nav(`/contact-us/${user.id}`);
                  }}
                >
                  Contact
                </button>
              </div>
            ))}

            {showSeeAllButton && (
              <div
                className="d-flex align-items-center justify-content-center shadow"
                style={{
                  width: "70px",
                  height: "70px",
                  backgroundColor: "#28a745",
                  color: "#fff",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: "16px",
                  borderRadius: "50%",
                  justifyContent: "center",
                  marginTop: "100px",
                }}
                onClick={() =>
                  nav(
                    `/all-companies?endpoint=${encodeURIComponent(
                      apiEndpoint
                    )}&heading=${encodeURIComponent(heading)}`
                  )
                }
              >
                See All
              </div>
            )}
          </div>

          <style>
            {`
            .hover-card {
              transition: transform 0.3s, box-shadow 0.3s;
            }
            .hover-card:hover {
              transform: translateY(-5px);
              box-shadow: 0 10px 20px rgba(0,0,0,0.5);
            }
            .custom-blue-btn {
              background-color: #0d6efd;
              padding: 8px;
              color: white;
              border: none;
              border-radius: 10px;
              transition: transform 0.2s, box-shadow 0.2s;
            }
            .custom-blue-btn:hover {
              background-color: #0b5ed7;
              transform: translateY(-2px);
              box-shadow: 0 4px 8px rgba(0,0,0,0.15);
            }
            @media (max-width: 576px) {
              .listing-card {
                width: 90% !important;
              }
            }
          `}
          </style>
        </>
      )}
    </div>
  );
};

export default CompanyListing;
