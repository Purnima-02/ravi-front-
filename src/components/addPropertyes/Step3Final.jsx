import React from "react";
import axios from "axios";
import "../../styles/addProperty.css";
import { useAuth } from "../../hooks/useAuth";

const Step3Final = ({ formData, setFormData, nextStep, prevStep }) => {
  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });
  const { token } = useAuth();
  const submitStep3 = async () => {
    try {
      const res = await axios.post(
        "http://localhost:8080/addProperty",
        formData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      // The backend response contains the new property id
      const propertyId = res.data.id;

      // Save id in formData so Step 4 can use it
      setFormData({ ...formData, propertyId });

      // Move to next step
      nextStep();
    } catch (err) {
      console.error(err);
      alert("Failed to add property.");
    }
  };
  const handleCheckboxChange = (e) => {
    const { value, checked } = e.target;

    setFormData((prevData) => {
      if (checked) {
        // Add selected amenity
        return { ...prevData, amenities: [...prevData.amenities, value] };
      } else {
        // Remove unselected amenity
        return {
          ...prevData,
          amenities: prevData.amenities.filter((item) => item !== value),
        };
      }
    });
  };
  return (
    <form
      className="step"
      onSubmit={(e) => {
        e.preventDefault();
        submitStep3();
      }}
    >
      <h2>Final Details</h2>
      <div>
        <label>
          RERA Approved
          <input
            type="checkbox"
            name="reraApproved"
            checked={formData.reraApproved}
            onChange={(e) =>
              setFormData({ ...formData, reraApproved: e.target.checked })
            }
          />
        </label>
      </div>

      <input
        type="text"
        name="approvalType"
        placeholder="Type of Approval"
        value={formData.approvalType}
        onChange={handleChange}
      />

      <div>
        <h3>Select Amenities</h3>
        {["Swimming Pool", "Gym", "Playground", "Park", "Club House"].map(
          (amenity) => (
            <label
              key={amenity}
              style={{ display: "block", marginBottom: "5px" }}
            >
              <input
                type="checkbox"
                name="amenities"
                value={amenity}
                checked={formData.amenities.includes(amenity)}
                onChange={handleCheckboxChange}
              />
              {amenity}
            </label>
          )
        )}
      </div>

      <input
        type="text"
        name="location"
        placeholder="Location"
        value={formData.location}
        onChange={handleChange}
      />
      <input
        type="text"
        name="locationUrl"
        placeholder="Location URL"
        value={formData.locationUrl}
        onChange={handleChange}
      />
      <input
        type="number"
        name="price"
        placeholder="Price (₹)"
        value={formData.price}
        onChange={handleChange}
      />

      <input
        type="text"
        name="highlights"
        placeholder="Highlights"
        value={formData.highlights}
        onChange={handleChange}
      />

      <div className="buttons">
        <button type="button" onClick={prevStep}>
          ← Back
        </button>
        <button type="submit">Next →</button>
      </div>
    </form>
  );
};

export default Step3Final;
