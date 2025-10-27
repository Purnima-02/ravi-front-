import React, { useEffect, useState, useRef } from "react";
import { BaseUrl } from "../../api/BaseUrl";
import { useAuth } from "../../hooks/useAuth";
import { FaHeart, FaComment } from "react-icons/fa";
import NavBar from "../NavBar";
import default_profile from "../../assets/default_profile_picture.jpeg";

export default function ReelsViewer() {
  const { token } = useAuth();
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentsVisible, setCommentsVisible] = useState({});
  const [comments, setComments] = useState({});
  const [isMobile, setIsMobile] = useState(false);
  const containerRef = useRef(null);

  // Responsive
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Fetch reels
  useEffect(() => {
    const fetchReels = async () => {
      if (!token) return setLoading(false);
      try {
        const res = await BaseUrl.get("/getAllReels", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const reelsWithVideos = await Promise.all(
          res.data.map(async (reel) => {
            const videoRes = await BaseUrl.get(`/getReelVideo/${reel.id}`, {
              headers: { Authorization: `Bearer ${token}` },
              responseType: "blob",
            });
            const videoUrl = URL.createObjectURL(videoRes.data);
            return { ...reel, videoUrl, liked: false };
          })
        );

        setReels(reelsWithVideos);
      } catch (err) {
        console.error("Error fetching reels:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchReels();
  }, [token]);

  const toggleLike = (id) => {
    setReels((prev) =>
      prev.map((r) => (r.id === id ? { ...r, liked: !r.liked } : r))
    );
  };

  const toggleCommentInput = (id) => {
    setCommentsVisible((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const addComment = (id, text) => {
    setComments((prev) => ({
      ...prev,
      [id]: [...(prev[id] || []), text],
    }));
  };

  if (loading)
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 bg-black text-white">
        Loading reels...
      </div>
    );

  if (!reels.length)
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 bg-black text-white">
        No reels found
      </div>
    );

  return (
    <div
      ref={containerRef}
      style={{
        height: "100vh",
        overflowY: "scroll",
        scrollSnapType: "y mandatory",
        backgroundColor: "black",
        position: "relative",
      }}
    >
      <NavBar />

      {reels.map((reel) => (
        <div
          key={reel.id}
          style={{
            height: "100vh",
            width: "100%",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            scrollSnapAlign: "start",
          }}
        >
          <div
            style={{
              width: isMobile ? "100%" : "420px",
              maxWidth: "90vw",
              height: isMobile ? "80vh" : "700px",
              backgroundColor: "#111",
              borderRadius: "22px",
              overflow: "hidden",
              position: "relative",
            }}
          >
            {/* Video */}
            <video
              src={reel.videoUrl}
              controls={false}
              loop
              autoPlay
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                borderRadius: "22px",
              }}
            />

            {/* Gradient overlay */}
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                width: "100%",
                height: "70%",
                background:
                  "linear-gradient(to top, rgba(0,0,0,0.8), transparent)",
              }}
            />

            {/* Overlay text */}
            <div
              style={{
                position: "absolute",
                bottom: "90px",
                left: "20px",
                color: "white",
                maxWidth: "75%",
              }}
            >
              <h3 style={{ fontWeight: 700, fontSize: "1.4rem" }}>
                {reel.title}
                <img
                  src={default_profile}
                  alt="profile"
                  style={{
                    width: "30px",
                    height: "30px",
                    borderRadius: "50%",
                    marginLeft: "10px",
                  }}
                />
              </h3>
              <p style={{ fontSize: "1rem", opacity: 0.85, lineHeight: 1.4 }}>
                {reel.descripation}
              </p>
            </div>

            {/* Buttons */}
            <div
              style={{
                position: "absolute",
                right: "20px",
                bottom: "160px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "20px",
              }}
            >
              <FaHeart
                style={{
                  color: reel.liked ? "red" : "gray",
                  fontSize: "2.3rem",
                  cursor: "pointer",
                }}
                onClick={() => toggleLike(reel.id)}
              />
              <FaComment
                style={{
                  color: "gray",
                  fontSize: "2.3rem",
                  cursor: "pointer",
                }}
                onClick={() => toggleCommentInput(reel.id)}
              />
            </div>

            {/* Comments Pop-up */}
            {commentsVisible[reel.id] && (
              <div
                style={{
                  position: "absolute",
                  bottom: "60px",
                  left: "0",
                  width: "100%",
                  maxHeight: "200px",
                  overflowY: "auto",
                  backgroundColor: "rgba(255, 255, 255, 0.97)",
                  borderTopLeftRadius: "14px",
                  borderTopRightRadius: "14px",
                  boxShadow: "0 -3px 10px rgba(0,0,0,0.1)",
                  padding: "12px 14px",
                  transition: "all 0.3s ease",
                  animation: "slideUp 0.25s ease",
                  zIndex: 50,
                }}
              >
                {comments[reel.id]?.length > 0 ? (
                  comments[reel.id].map((c, i) => (
                    <p
                      key={i}
                      style={{
                        margin: "6px 0",
                        fontSize: "0.95rem",
                        color: "#111",
                        lineHeight: "1.4",
                      }}
                    >
                      {c}
                    </p>
                  ))
                ) : (
                  <p style={{ textAlign: "center", color: "#777" }}>
                    No comments yet
                  </p>
                )}
              </div>
            )}

            {/* Comment Input Bar */}
            {commentsVisible[reel.id] && (
              <div
                style={{
                  position: "absolute",
                  bottom: "10px",
                  left: "0",
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  padding: "8px 12px",
                  backgroundColor: "rgba(255, 255, 255, 0.95)",
                  borderTop: "1px solid #ddd",
                  boxShadow: "0 -1px 5px rgba(0,0,0,0.05)",
                }}
              >
                <input
                  type="text"
                  placeholder="Add a comment..."
                  style={{
                    flex: 1,
                    padding: "8px 10px",
                    borderRadius: "20px",
                    border: "1px solid #090606ff",
                    outline: "none",
                    fontSize: "14px",
                    color: "#030202ff",
                    backgroundColor: "#f9f9f9",
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && e.target.value.trim()) {
                      addComment(reel.id, e.target.value.trim());
                      e.target.value = "";
                    }
                  }}
                />

                <button
                  onClick={(e) => {
                    const input =
                      e.target.closest("div").querySelector("input");
                    if (input && input.value.trim()) {
                      addComment(reel.id, input.value.trim());
                      input.value = "";
                    }
                  }}
                  style={{
                    marginLeft: "10px",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#0095f6"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="22" y1="2" x2="11" y2="13"></line>
                    <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
