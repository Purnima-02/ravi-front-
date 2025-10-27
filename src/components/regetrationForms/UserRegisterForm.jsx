import React, { useState } from "react";
import "../../styles/UserRegisterationFormStyles.css";
import ProfileImageDefault from "../../assets/Default_profile_picture.jpeg";
import { BaseUrl } from "../../api/BaseUrl";
import { useNavigate } from "react-router-dom";

export default function RegisterForm() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    category: "",
    role: "",
    planType: "",
    description: "",
    location: "",
    experience: "",
    referralCode: "",
    deals: "",
    selectedDuration: 1,
  });

  const [profileImage, setProfileImage] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "role") {
      if (value === "PROFESSIONAL") {
        setFormData((prev) => ({
          ...prev,
          role: value,
          planType: "PROFESSIONAL_SINGLE",
        }));
        return;
      } else if (value === "MARKETER") {
        setFormData((prev) => ({ ...prev, role: value, planType: "" }));
        return;
      } else {
        setFormData((prev) => ({ ...prev, role: value, planType: "" }));
        return;
      }
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setProfileImage(e.target.files[0]);
  };

  // ✅ Handle Registration Submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => data.append(key, value));
    if (profileImage) data.append("profileImage", profileImage);

    try {
      const res = await BaseUrl.post(
        "http://localhost:8080/login/register",
        data,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      const responseData = res.data;
      console.log("✅ Registration Response:", responseData);

      // OWNER — no payment required
      if (responseData.user && responseData.user.role === "OWNER") {
        alert("Owner registered successfully! No payment required.");
        navigate("/login/user");
        return;
      }

      // PROFESSIONAL (with price ₹4999)
      if (responseData.user && responseData.user.role === "PROFESSIONAL") {
        const order = await createRazorpayOrder(4999, responseData.user.id);
        openRazorpay(order, responseData.user.id);
        return;
      }

      // MARKETER — based on plan type
      if (responseData.order && responseData.userId) {
        openRazorpay(responseData.order, responseData.userId);
      } else if (responseData.user && responseData.user.role === "MARKETER") {
        const price =
          responseData.user.planType === "MARKETER_EXPORT" ? 7999 : 14999;
        const order = await createRazorpayOrder(price, responseData.user.id);
        openRazorpay(order, responseData.user.id);
      } else {
        alert("User registered successfully!");
        navigate("/login/user");
      }
    } catch (err) {
      console.error("❌ Registration failed:", err);
      alert("Registration failed!");
    }
  };

  // ✅ Create order from backend (optional direct)
  const createRazorpayOrder = async (price, userId) => {
    const res = await BaseUrl.post("http://localhost:8080/login/create-order", {
      price,
      userId,
    });
    return res.data.order;
  };

  // ✅ Open Razorpay Payment Window
  const openRazorpay = (order, userId) => {
    const options = {
      key: "rzp_test_RFWJ8v6eA9fNKQ", // replace with your Razorpay test key
      amount: order.amount,
      currency: order.currency,
      name: "Weekdays Properties",
      description: "Account Activation Payment",
      order_id: order.id,
      handler: async function (response) {
        try {
          const verifyRes = await BaseUrl.post("/login/verify-payment", null, {
            params: {
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
              userId: userId,
            },
          });

          alert("✅ Payment successful! Account activated.");
          navigate("/login/user");
        } catch (error) {
          console.error("❌ Payment verification failed:", error);
          alert("Payment verification failed!");
        }
      },
      prefill: {
        name: formData.username,
        email: formData.email,
        contact: formData.phone,
      },
      theme: {
        color: "#0b5ed7",
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", async function () {
      alert("Payment failed. Please try again.");
      try {
        await BaseUrl.delete(
          `http://localhost:8080/login/delete-user/${userId}`
        );
      } catch (error) {
        console.error("❌ Failed to delete user after failed payment:", error);
      }
    });
    rzp.open();
  };

  return (
    <div className="register-form-container">
      <h1 className="formHeading">Register</h1>

      <form onSubmit={handleSubmit}>
        <div className="profile-Photo">
          <div className="profile-preview-wrapper">
            <img
              src={
                profileImage
                  ? URL.createObjectURL(profileImage)
                  : ProfileImageDefault
              }
              alt="Profile Preview"
              className="profile-preview"
            />
          </div>

          <label className="custom-file-upload">
            Upload Profile
            <input type="file" onChange={handleFileChange} />
          </label>
        </div>

        <div className="commonFields">
          <input
            type="text"
            name="username"
            placeholder="Full Name"
            value={formData.username}
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
          />
          <input
            type="tel"
            name="phone"
            placeholder="Phone Number"
            value={formData.phone}
            onChange={handleChange}
            required
          />

          <div className="password-field">
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        {/* Role Dropdown */}
        <div className="role-dropdown">
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            required
          >
            <option value="">Select Profession</option>
            <option value="PROFESSIONAL">Professional</option>
            <option value="OWNER">Owner</option>
            <option value="MARKETER">Marketer</option>
          </select>
        </div>

        {/* PROFESSIONAL Fields */}
        {formData.role === "PROFESSIONAL" && (
          <div className="role-fields">
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="">Select Category</option>
              <option value="Plumber">Plumber</option>
              <option value="Painter">Painter</option>
              <option value="Electrician">Electrician</option>
            </select>

            <textarea
              name="description"
              placeholder="Description"
              value={formData.description}
              onChange={handleChange}
            />

            <input
              type="text"
              name="location"
              placeholder="Location"
              value={formData.location}
              onChange={handleChange}
            />

            <input
              type="number"
              name="experience"
              placeholder="Experience (Years)"
              value={formData.experience}
              onChange={handleChange}
            />

            <input
              type="text"
              name="referralCode"
              placeholder="Referral Code"
              value={formData.referralCode}
              onChange={handleChange}
            />

            <div>
              <label>Price (₹)</label>
              <input type="number" value="4999" readOnly />
            </div>
          </div>
        )}
        {formData.role === "OWNER" && (
          <div className="role-fields">
            <textarea
              name="description"
              placeholder="Description"
              value={formData.description}
              onChange={handleChange}
            />

            <input
              type="text"
              name="location"
              placeholder="Location"
              value={formData.location}
              onChange={handleChange}
            />

            <input
              type="number"
              name="experience"
              placeholder="Experience (Years)"
              value={formData.experience}
              onChange={handleChange}
            />

            <input
              type="text"
              name="referralCode"
              placeholder="Referral Code (Optional)"
              value={formData.referralCode}
              onChange={handleChange}
            />

            <input
              type="text"
              name="deals"
              placeholder="Deals (Optional)"
              value={formData.deals}
              onChange={handleChange}
            />
          </div>
        )}

        {/* MARKETER Fields */}
        {formData.role === "MARKETER" && (
          <div className="role-fields">
            <label>Marketing Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              <option value="">Select</option>
              <option value="Villas">Villas</option>
              <option value="Plots">Plots</option>
              <option value="Lands">Lands</option>
              <option value="Form Plots">Form Plots</option>
              <option value="Houses">Houses</option>
            </select>

            <label>Choose Plan</label>
            <div>
              <label style={{ color: "black" }}>
                <input
                  className="marketer-paln"
                  type="radio"
                  name="planType"
                  value="MARKETER_EXPORT"
                  checked={formData.planType === "MARKETER_EXPORT"}
                  onChange={handleChange}
                />{" "}
                Exports (₹7999)
              </label>
              <label style={{ color: "black" }}>
                <input
                  type="radio"
                  name="planType"
                  value="MARKETER_EXPORT_PRO"
                  className="marketer-paln"
                  checked={formData.planType === "MARKETER_EXPORT_PRO"}
                  onChange={handleChange}
                />{" "}
                Exports Pro (₹14999)
              </label>
            </div>

            <textarea
              name="description"
              placeholder="Description"
              value={formData.description}
              onChange={handleChange}
            />

            <input
              type="text"
              name="location"
              placeholder="Location"
              value={formData.location}
              onChange={handleChange}
            />

            <input
              type="number"
              name="experience"
              placeholder="Experience (Years)"
              value={formData.experience}
              onChange={handleChange}
            />

            <input
              type="text"
              name="referralCode"
              placeholder="Referral Code (Optional)"
              value={formData.referralCode}
              onChange={handleChange}
            />

            <input
              type="text"
              name="deals"
              placeholder="Deals (Optional)"
              value={formData.deals}
              onChange={handleChange}
            />
          </div>
        )}

        <button type="submit">Register</button>
        <button
          className="company"
          type="button"
          onClick={() => navigate("/companyRegister")}
        >
          Register as Company
        </button>
      </form>
    </div>
  );
}
