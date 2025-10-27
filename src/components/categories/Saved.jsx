import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BaseUrl } from "../../api/BaseUrl";
import { useAuth } from "../../hooks/useAuth";
import { Container, Row, Col, Card, Button, Badge } from "react-bootstrap";
import verifiedIcon from "../../assets/verified_icon.png";

import {
  FaBookmark,
  FaRegBookmark,
  FaShareAlt,
  FaWhatsapp,
  FaFacebookF,
  FaInstagram,
  FaLink,
} from "react-icons/fa";
import axios from "axios";

const Saved = () => {
  const { token } = useAuth();
  const [savedProperties, setSavedProperties] = useState([]);
  const [imageUrls, setImageUrls] = useState({});
  const [savedMap, setSavedMap] = useState({});
  const [loadingIds, setLoadingIds] = useState({});
  const [shareOpenId, setShareOpenId] = useState(null);

  const nav = useNavigate();

  const fetchSaved = async () => {
    try {
      const res = await BaseUrl.get("/saved", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSavedProperties(res.data);

      const map = {};
      res.data.forEach((item) => {
        map[item.property.id] = true;
      });
      setSavedMap(map);

      const urls = {};
      for (const item of res.data) {
        const property = item.property;
        const photo = property.photos?.[0];
        if (!photo?.id) continue;

        try {
          const imageRes = await fetch(
            `${BaseUrl.defaults.baseURL}getPropertyImage/${photo.id}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          if (!imageRes.ok) throw new Error("Image fetch failed");
          const blob = await imageRes.blob();
          urls[property.id] = URL.createObjectURL(blob);
        } catch {
          urls[property.id] =
            "https://via.placeholder.com/400x200?text=No+Image";
        }
      }
      setImageUrls(urls);
    } catch (err) {
      console.error("Error fetching saved properties:", err);
    }
  };

  useEffect(() => {
    fetchSaved();
  }, [token]);

  const handleSaveToggle = async (propertyId) => {
    const isCurrentlySaved = savedMap[propertyId];
    setLoadingIds((prev) => ({ ...prev, [propertyId]: true }));
    try {
      if (isCurrentlySaved) {
        await axios.delete(`${BaseUrl.defaults.baseURL}save/${propertyId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        await axios.post(
          `${BaseUrl.defaults.baseURL}save/${propertyId}`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }
      fetchSaved();
    } catch (error) {
      console.error("Error toggling save:", error);
    } finally {
      setLoadingIds((prev) => ({ ...prev, [propertyId]: false }));
    }
  };

  const handleShareClick = (propertyId) => {
    setShareOpenId((prev) => (prev === propertyId ? null : propertyId));
  };

  const shareUrls = (property) => {
    const url = encodeURIComponent(
      window.location.origin + `/singleProperty/${property.id}`
    );
    return {
      whatsapp: `https://api.whatsapp.com/send?text=${url}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      instagram: `https://www.instagram.com/?url=${url}`,
      link: window.location.origin + `/singleProperty/${property.id}`,
    };
  };

  const handleCopyLink = (link) => {
    navigator.clipboard.writeText(link);
    alert("Link copied to clipboard!");
  };

  return (
    <Container className="my-4">
      <h2 className="text-center fw-bold mb-4">Saved Properties</h2>
      <Row className="g-4">
        {savedProperties.length > 0 ? (
          savedProperties.map((item) => {
            const property = item.property;
            const isSaved = savedMap[property.id];
            const isLoading = loadingIds[property.id];
            const shareUrlsObj = shareUrls(property);

            return (
              <Col key={property.id} xs={12}>
                <Card
                  className="shadow-sm border-0 rounded-3 hover-card category-card"
                  style={{ cursor: "pointer", position: "relative" }}
                  onClick={() => nav(`/singleProperty/${property.id}`)}
                >
                  <div className="d-flex flex-column flex-md-row">
                    {/* Image */}
                    <div
                      className="flex-shrink-0"
                      style={{ flex: "0 0 42%", height: "100%" }}
                    >
                      <Card.Img
                        src={
                          imageUrls[property.id] ||
                          "https://via.placeholder.com/400x200?text=No+Image"
                        }
                        style={{
                          height: "100%",
                          objectFit: "cover",
                          borderTopLeftRadius: "0.5rem",
                          borderBottomLeftRadius: "0.5rem",
                        }}
                      />
                    </div>

                    {/* Info */}
                    <div className="flex-grow-1 d-flex flex-column">
                      <Card.Header className="d-flex justify-content-between align-items-center bg-transparent border-0 px-3 pt-3">
                        <span className="fw-medium">OWNER</span>
                        <div className="d-flex align-items-center gap-2">
                          {property._verifiedproperty && (
                            <div className="d-flex align-items-center gap-1">
<img src={verifiedIcon} alt="Verified" style={{ width: 25, height: 25 }} />
                              <span className="text-success fw-semibold">
                                Verified
                              </span>
                            </div>
                          )}
                          <Badge bg="dark">#{property.id}</Badge>
                        </div>
                      </Card.Header>

                      <Card.Body className="d-flex flex-column px-3">
                        <Card.Title className="fw-semibold mb-3">
                          {property.projectName ||
                            property.selectProperty ||
                            "Property"}
                        </Card.Title>
                        <Card.Text className="text-muted mb-4">
                          📍 {property.location || "Unknown"} <br />
                          🏠 {property.selectProperty || "-"} <br />
                          💰 ₹{property.price || "N/A"} <br />
                          ✨ {property.highlights || "-"}
                        </Card.Text>

                        <div className="d-flex gap-2 flex-wrap mt-auto">
                          <Button
                            size="sm"
                            className="custom-blue-btn flex-fill"
                            onClick={(e) => {
                              e.stopPropagation();
                              nav(`/contact-us/${property.id}`);
                            }}
                          >
                            📞 Call
                          </Button>
                          <Button
                            size="sm"
                            className="custom-blue-btn flex-fill d-flex justify-content-center align-items-center"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleShareClick(property.id);
                            }}
                          >
                            <FaShareAlt /> Share
                          </Button>
                          <Button
                            size="sm"
                            className={`custom-blue-btn flex-fill d-flex justify-content-center align-items-center ${
                              isSaved ? "saved" : ""
                            }`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSaveToggle(property.id);
                            }}
                            disabled={isLoading}
                            style={{ gap: "4px" }}
                          >
                            {isSaved ? <FaBookmark /> : <FaRegBookmark />} Save
                          </Button>
                        </div>
                      </Card.Body>
                    </div>
                  </div>

                  {/* Share Popup */}
                  {shareOpenId === property.id && (
                    <div
                      className="share-popup p-2 shadow rounded bg-white"
                      style={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        zIndex: 10,
                        minWidth: "200px",
                      }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <h6 className="mb-2">Share Property</h6>
                      <div className="d-flex flex-column gap-2">
                        <Button
                          size="sm"
                          variant="outline-secondary"
                          onClick={() => handleCopyLink(shareUrlsObj.link)}
                        >
                          <FaLink /> Copy Link
                        </Button>
                        <Button
                          size="sm"
                          variant="outline-success"
                          href={shareUrlsObj.whatsapp}
                          target="_blank"
                        >
                          <FaWhatsapp /> WhatsApp
                        </Button>
                        <Button
                          size="sm"
                          variant="outline-primary"
                          href={shareUrlsObj.facebook}
                          target="_blank"
                        >
                          <FaFacebookF /> Facebook
                        </Button>
                        <Button
                          size="sm"
                          variant="outline-danger"
                          href={shareUrlsObj.instagram}
                          target="_blank"
                        >
                          <FaInstagram /> Instagram
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setShareOpenId(null)}
                        >
                          Close
                        </Button>
                      </div>
                    </div>
                  )}
                </Card>
              </Col>
            );
          })
        ) : (
          <p className="text-center text-muted">No saved properties yet.</p>
        )}
      </Row>

      <style>
        {`
          .hover-card {
            transition: transform 0.3s, box-shadow 0.3s;
            background-color: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(5px);
          }
          .hover-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 20px rgba(0, 0, 0, 0.15);
          }
          .category-card {
            min-height: 280px;
          }
          @media (max-width: 768px) {
            .hover-card {
              flex-direction: column !important;
              transform: none !important;
              box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
            }
          }

          .custom-blue-btn {
            background-color: #0e1116ff;
            color: white;
            border: none;
            transition: transform 0.2s, box-shadow 0.2s;
          }

          .custom-blue-btn:hover {
            background-color: #0b5ed7;
            transform: translateY(-2px);
            box-shadow: 0 4px 8px rgba(0,0,0,0.15);
          }

          .custom-blue-btn:disabled {
            opacity: 0.7;
            cursor: not-allowed;
          }

          .custom-blue-btn.saved {
            background-color: #0e1116ff;
          }
        `}
      </style>
    </Container>
  );
};

export default Saved;
