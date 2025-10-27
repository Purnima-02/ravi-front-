import React, { useEffect, useState } from "react";
import "../../styles/ProfilePage.css";
import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import NavBar from "../NavBar";
import { BaseUrl } from "../../api/BaseUrl";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [profileImg, setProfileImg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [properties, setProperties] = useState([]);
  const [reels, setReels] = useState([]);
  const [editForm, setEditForm] = useState({});
  const [referals, setReferals] = useState([]);
  const [showReferals, setShowReferals] = useState(false);

  const { token: contextToken, role: contextRole } = useAuth();
  const navigate = useNavigate();
  const token = contextToken || localStorage.getItem("token");
  const role = contextRole || localStorage.getItem("role");

  const [activeSection, setActiveSection] = useState(""); // "", "edit", "uploaded", "reels"

  // Redirect COMPANY users
  useEffect(() => {
    if (role && role.toUpperCase() === "COMPANY") {
      navigate("/companyprofile");
    }
  }, [role, navigate]);

  // Fetch user + profile image
  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    if (role && role.toUpperCase() === "COMPANY") return;

    const fetchUserAndImage = async () => {
      try {
        const userRes = await BaseUrl.get("/userdetails", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(userRes.data);

        setEditForm({
          username: userRes.data.username || "",
          email: userRes.data.email || "",
          category: userRes.data.category || "",
          experience: userRes.data.experience || 0,
          location: userRes.data.location || "",
          description: userRes.data.description || "",
        });

        try {
          const imgRes = await BaseUrl.get(
            `/free-acess/getProfileImg/${userRes.data.id}`,
            {
              headers: { Authorization: `Bearer ${token}` },
              responseType: "blob",
            }
          );
          setProfileImg(URL.createObjectURL(imgRes.data));
        } catch {
          setProfileImg("/default-avatar.png");
        }
      } catch (err) {
        console.error(err);
        setError("Failed to fetch user data");
      } finally {
        setLoading(false);
      }
    };

    fetchUserAndImage();
  }, [token, navigate, role]);

  // ---------- Edit Handlers ----------
  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSubmit = async () => {
    try {
      const res = await BaseUrl.put(`/Profile/${user.id}`, editForm, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(res.data);
      setActiveSection(""); // Close edit modal
      alert("Profile updated successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to update profile");
    }
  };

  // ---------- Section Buttons ----------
  const handleEditClick = () => setActiveSection("edit");

  const handleUploadClick = async () => {
    if (!user) return;
    try {
      const res = await BaseUrl.get(`/myUploads/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProperties(res.data);
      setActiveSection("uploaded");
    } catch (err) {
      console.error(err);
      alert("Failed to fetch uploaded properties");
    }
  };

  const handleReelsClick = async () => {
    if (!user) return;
    try {
      const res = await BaseUrl.get(`/getReels/${user.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const updatedReels = res.data.map((reel) => ({
        ...reel,
        reelUrl: `http://localhost:8080/uploads/reels/${reel.reelPath}`,
      }));
      setReels(updatedReels);
      setActiveSection("reels");
    } catch (err) {
      console.error(err);
      alert("Failed to fetch reels");
    }
  };

  // ---------- Referral Click ----------
  const handleReferalClick = () => {
    BaseUrl.get("/myreferals", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        setReferals(res.data);
        setShowReferals(true);
      })
      .catch((err) => {
        console.log(err);
      });
  };

  // ---------- Return JSX ----------
  if (loading) return <p style={{ textAlign: "center" }}>Loading...</p>;
  if (error) return <p style={{ textAlign: "center", color: "red" }}>{error}</p>;
  if (!user) return null;

  return (
    <div className="profile-page">
      <NavBar />

      {/* ---------- Profile Card ---------- */}
      <div className="profile-container">
        <div className="profile-card">
          <div className="profile-top">
            <img
              src={profileImg || "/default-avatar.png"}
              alt="Profile"
              className="profile-img"
            />
            <div className="profile-text">
              <h2>{user.username}</h2>
              <p className="category">{user.category}</p>
              <p className="referral-code">
                <strong>Referral Code:</strong> {user.my_referralCode || "N/A"}
              </p>
            </div>
          </div>

          {/* ---------- Stats ---------- */}
          <div className="profile-stats">
            <div className="stat-box">
              <h3>{properties.length}</h3>
              <p>Uploaded</p>
            </div>
            <div className="stat-box">
              <h3>{properties.length}</h3>
              <p>Total</p>
            </div>
          </div>

          {/* ---------- Contact Info ---------- */}
          <div className="profile-details">
            <div>
              <strong>Category:</strong> {user.category}
            </div>
          </div>

          {/* ---------- Action Buttons ---------- */}
          <div className="profile-actions">
            <button className="btn edit" onClick={handleEditClick}>
              Edit Profile
            </button>
            <button className="btn upload" onClick={handleUploadClick}>
              Uploaded
            </button>
            <button className="btn reels" onClick={handleReelsClick}>
              Reels
            </button>
            <button className="btn referal" onClick={handleReferalClick}>
              My Referrals
            </button>
          </div>
        </div>
      </div>

      {/* ---------- Edit Modal ---------- */}
      {activeSection === "edit" && (
        <div className="modal-overlay" onClick={() => setActiveSection("")}>
          <div
            className="profile-properties"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Edit Profile</h2>
            {["category"].map((field) => (
              <input
                key={field}
                type={field === "experience" ? "number" : "text"}
                name={field}
                value={editForm[field]}
                onChange={handleEditChange}
                placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
              />
            ))}
            <div className="modal-buttons">
              <button className="btn save" onClick={handleEditSubmit}>
                Save
              </button>
              <button
                className="btn cancel"
                onClick={() => setActiveSection("")}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------- Uploaded Properties ---------- */}
      {activeSection === "uploaded" && properties.length > 0 && (
        <div className="profile-properties">
          <h3>Uploaded Properties</h3>
          <div className="properties-grid">
            {properties.map((prop) => (
              <div
                key={prop.id}
                className="property-card"
                onClick={() => navigate(`/singleProperty/${prop.id}`)}
              >
                <h4>{prop.projectName || "Unnamed Property"}</h4>
                <p>
                  <strong>Location:</strong> {prop.location}
                </p>
                <p>
                  <strong>Price:</strong> ₹{prop.price}
                </p>
                <p>
                  <strong>Type:</strong> {prop.selectProperty}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ---------- Reels ---------- */}
      {activeSection === "reels" && reels.length > 0 && (
        <div className="profile-reels">
          <h3>Uploaded Reels</h3>
          <div className="properties-grid">
            {reels.map((reel) => (
              <div key={reel.id} className="property-card">
                <h4>{reel.title}</h4>
                <p>{reel.descripation}</p>
                <video width="100%" height="240" controls>
                  <source src={reel.reelUrl} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ---------- Referrals ---------- */}
      {showReferals && (
        <div className="referals-list">
          <h3>My Referrals</h3>
          {referals.length === 0 ? (
            <p>No referrals for you.</p>
          ) : (
            <ul>
              {referals.map((ref) => (
                <li key={ref.id}>
                  <strong>{ref.username || ref.name}</strong> —{" "}
                  {ref.phone || "No phone"}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
