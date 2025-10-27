import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ProfileImageDefault from "../../assets/Default_profile_picture.jpeg";
import { BaseUrl } from "../../api/BaseUrl";
import "../../styles/CompanyRegisterForm.css";

export default function CompanyRegisterForm() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: "",
    email: "",
    role: "COMPANY",
    companyName: "",
    description: "",
    experience: "",
    totalProjects: "",
    ongoingProjects: "",
    completedProjects: "",
    companyAddress: "",
    phone: "",
    planType: "",
    selectedDuration: 1,
  });

  const [companyLogo, setCompanyLogo] = useState(null);
  const [companyWallpaper, setCompanyWallpaper] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePlanSelect = (plan) => {
    setFormData((prev) => ({ ...prev, planType: plan }));
  };

  const handleFileChange = (e) => setCompanyLogo(e.target.files[0]);
  const handleWallpaperChange = (e) => setCompanyWallpaper(e.target.files[0]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => data.append(key, value));
    if (companyLogo) data.append("companyLogo", companyLogo);
    if (companyWallpaper) data.append("companyWallpaper", companyWallpaper);

    try {
      const res = await BaseUrl.post("/login/register", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const responseData = res.data;
      console.log("✅ Backend Response:", responseData);

      // If backend returned an order → open Razorpay
      if (responseData.order && responseData.userId) {
        openRazorpay(responseData.order, responseData.userId);
        return;
      }

      // Otherwise, registration done without payment
      alert("Company registered successfully!");
      navigate("/login/user");
    } catch (err) {
      console.error("❌ Registration failed:", err);
      alert("Registration failed!");
    }
  };

  // ✅ Razorpay Payment Window
  const openRazorpay = (order, userId) => {
    console.log("🧾 Opening Razorpay with order:", order);

    const options = {
      key: "rzp_test_RFWJ8v6eA9fNKQ", // your Razorpay test key
      amount: order.amount,
      currency: order.currency,
      name: "Weekdays Properties",
      description: "Company Registration Payment",
      order_id: order.id,
      handler: async function (response) {
        try {
          await BaseUrl.post("/login/verify-payment", null, {
            params: {
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
              userId,
            },
          });
          alert("✅ Payment successful! Company account activated.");
          navigate("/login/user");
        } catch (error) {
          console.error("❌ Payment verification failed:", error);
          alert("Payment verification failed!");
        }
      },
      prefill: {
        name: formData.companyName,
        email: formData.email,
        contact: formData.phone,
      },
      theme: { color: "#0b5ed7" },
    };

    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", async function () {
      alert("Payment failed. Please try again.");
      try {
        await BaseUrl.delete(`/login/delete-user/${userId}`);
      } catch (error) {
        console.error("❌ Failed to delete user after failed payment:", error);
      }
    });
    rzp.open();
  };

  return (
    <div className="companyRegisterForm">
      <h1 className="formHeading">Company Register</h1>

      <form onSubmit={handleSubmit}>
        {/* MEDIA UPLOAD SECTION */}
        <div className="media-upload-section">
          {/* Wallpaper */}
          <div
            className="wallpaper-upload"
            onClick={() => document.getElementById("wallpaperInput").click()}
          >
            <img
              src={
                companyWallpaper
                  ? URL.createObjectURL(companyWallpaper)
                  : ProfileImageDefault
              }
              alt="Wallpaper Preview"
            />
            <span className="upload-text wallpaper-text">Upload Wallpaper</span>
            <input
              type="file"
              id="wallpaperInput"
              style={{ display: "none" }}
              onChange={handleWallpaperChange}
            />
          </div>

          {/* Logo */}
          <div
            className="logo-upload"
            onClick={() => document.getElementById("logoInput").click()}
          >
            <img
              src={
                companyLogo
                  ? URL.createObjectURL(companyLogo)
                  : ProfileImageDefault
              }
              alt="Logo Preview"
            />
            <span className="upload-text logo-text">Upload Logo</span>
            <input
              type="file"
              id="logoInput"
              style={{ display: "none" }}
              onChange={handleFileChange}
            />
          </div>
        </div>

        {/* INPUT FIELDS */}
        <input
          type="text"
          name="username"
          placeholder="Username"
          value={formData.username}
          onChange={handleChange}
          required
        />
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
        <input
          type="text"
          name="companyName"
          placeholder="Company Name"
          value={formData.companyName}
          onChange={handleChange}
          required
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          required
        />
        <textarea
          name="description"
          placeholder="Company Description"
          value={formData.description}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="experience"
          placeholder="Experience (Years)"
          value={formData.experience}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="totalProjects"
          placeholder="Total Projects"
          value={formData.totalProjects}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="ongoingProjects"
          placeholder="Ongoing Projects"
          value={formData.ongoingProjects}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="completedProjects"
          placeholder="Completed Projects"
          value={formData.completedProjects}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="companyAddress"
          placeholder="Company Address"
          value={formData.companyAddress}
          onChange={handleChange}
          required
        />
        <input
          type="number"
          name="phone"
          placeholder="Contact Number"
          value={formData.phone}
          onChange={handleChange}
          required
        />

        {/* PLAN OPTIONS */}
        <label>Choose Plan</label>
        <div className="plan-options">
          <button
            type="button"
            className={`blue-plan ${
              formData.planType === "COMPANY_NORMAL" ? "selected-plan" : ""
            }`}
            onClick={() => handlePlanSelect("COMPANY_NORMAL")}
          >
            ₹14999 / Month
          </button>

          <button
            type="button"
            className={`red-plan ${
              formData.planType === "COMPANY_PRO" ? "selected-plan" : ""
            }`}
            onClick={() => handlePlanSelect("COMPANY_PRO")}
          >
            ₹19999 / Month
          </button>
        </div>

        {formData.planType && (
          <div className="duration-section">
            <label>Select Duration</label>
            <select
              name="selectedDuration"
              value={formData.selectedDuration}
              onChange={handleChange}
              required
            >
              <option value={1}>1 Month</option>
              <option value={3}>3 Months</option>
              <option value={6}>6 Months</option>
            </select>

            <p className="total-amount">
              <strong>Total Amount:</strong>{" "}
              {formData.planType === "COMPANY_NORMAL"
                ? `₹${14999 * formData.selectedDuration}`
                : `₹${19999 * formData.selectedDuration}`}
            </p>
          </div>
        )}

        <button type="submit">Register & Pay</button>
      </form>
    </div>
  );
}
