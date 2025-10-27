import React, { useEffect, useState } from "react";
import { BaseUrl } from "../../api/BaseUrl";
import DefaultProfile from "../../assets/Default_profile_picture.jpeg";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

const ListingCards = ({ apiEndpoint, heading, showSeeAllButton = true }) => {
  const [users, setUsers] = useState([]);
  const [images, setImages] = useState({});
  const [error, setError] = useState("");
  const nav = useNavigate();

  // Fetch users
  useEffect(() => {
    BaseUrl.get(apiEndpoint)
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setUsers(res.data);
          setError("");
        } else {
          setUsers([]);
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
            map[user.id] = DefaultProfile;
          }
        })
      );
      setImages(map);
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

          {/* ✅ FLEX CONTAINER (LEFT ALIGNED) */}
          <div
            className="d-flex flex-wrap gap-4"
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "flex-start", // LEFT ALIGN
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
    onClick={() => nav(`/profile/${user.id}`)} // Card click
  >
    <div className="d-flex justify-content-center mb-2">
      <img
        src={images[user.id] || DefaultProfile}
        alt={user.name}
        style={{
          width: "80px",
          height: "80px",
          borderRadius: "50%",
          objectFit: "cover",
          border: "2px solid #eee",
        }}
        onError={(e) => (e.target.src = DefaultProfile)}
      />
    </div>
    <h5 className="text-left mb-1">{user.username}</h5>

    <p className="text-left mb-1">
      Experience: {user.experience || 0} yrs
    </p>
    <p className="text-left mb-2">Deals: {user.deals || 0}</p>
    <p className="text-left mb-2">
      Category: {user.category || "N/A"}
    </p>

    {/* ✅ Contact button navigates to /contact-us/:id */}
    <button
      className="custom-blue-btn w-100"
      style={{ marginTop: "5px" }}
      onClick={(e) => {
        e.stopPropagation(); // Prevent parent card click
        nav(`/contact-us/${user.id}`);
      }}
    >
      Contact
    </button>
  </div>
))}

            {/* ✅ See All button */}
            {showSeeAllButton && (
              <div
                className="d-flex align-items-center justify-content-center shadow"
                style={{
                  alignItems: "center",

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
                    `/all-profiles?endpoint=${encodeURIComponent(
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

export default ListingCards;