import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./hooks/useAuth";
import LoginUserForm from "./components/LoginUserForm";
import AllProfilesPage from "./components/listings/AllProfilesPage";

import Dashboard from "./components/Dashboard";
import PaymentPage from "./components/PaymentPage";
import AddProperty from "./components/AddProperty";
import SingeleCategorie from "./components/categories/SingeleCategorie";
import SingleProperty from "./components/categories/SingleProperty";
import ProtectedRoute from "./hooks/ProtectedRoute";
import "./App.css";
import CompanyProfilePage from "./components/Profile/CompanyProfile";

import ProfilePage from "./components/Profile/ProfilePage";
import ReelsViewer from "./components/reels/ReelsViewer";
import UserRegisterForm from "./components/regetrationForms/UserRegisterForm";
import Saved from "./components/categories/Saved";
import PickersAndMoversForm from "./components/forms/PickersAndMoversForm";
import BuildWithConfidence from "./components/forms/BuildWithConfidence";
import LoanApplicationForm from "./components/forms/LoanApplicationForm";
import MyRequirementsForm from "./components/forms/MyRequirementsForm";
import EmiCalculatorForm from "./components/forms/EmiCalculatorForm";
import FranchiseMain from "./components/franchise/FranchiseMain";
import AddForms from "./components/company/Addforms";
import PostReel from "./components/reels/PostReel";
import Profile from "./components/Profile/Profile";
import FranchiseMapSection from "./components/franchise/FranchiseMapSection";
import FranchiseFormSection from "./components/franchise/FranchiseFormSection";
import OwnersSection from "./components/franchise/OwnersSection";
import AllProjectsPage from "./components/listings/AllProjectsPage";
import CompanyRegisterForm from "./components/regetrationForms/CompanyRegetrationForm";
import SingleProject from "./components/categories/SingleProject";
import AllCompaniesPage from "./components/listings/AllCompaniesPage";
import FranchiseRegisterForm from "./components/regetrationForms/FranchiseRegisterForm";
import FranchiseProfile from "./components/Profile/FranchiseProfile/";
import ContactUsForm from "./components/forms/ContactUsForm";
function PrivateRoute({ children }) {
  const { token } = useAuth();
  return token ? children : <Navigate to="/" replace />;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/contact-us/:id" element={<ContactUsForm />} />
          <Route path="/" element={<Dashboard />} />
          <Route path="/all-profiles" element={<AllProfilesPage />} />
          <Route path="/login/user" element={<LoginUserForm />} />
          <Route path="/register/user" element={<UserRegisterForm />} />
          <Route path="/payment" element={<PaymentPage />} />
          <Route path="/all-companies" element={<AllCompaniesPage />} />
          <Route path="/franchiseReg" element={<FranchiseRegisterForm />} />
          <Route path="/profile/:userId" element={<Profile />} />
          <Route path="/FranchiseProfile" element={<FranchiseProfile />} />
          <Route
            path="/addProperty"
            element={
              <ProtectedRoute>
                <AddProperty />
              </ProtectedRoute>
            }
          />
          <Route path="/companyRegister" element={<CompanyRegisterForm />} />

          <Route
            path="/singleProperty/:propId"
            element={
              <ProtectedRoute>
                <SingleProperty />
              </ProtectedRoute>
            }
          />

          <Route
            path="/singleProject/:propId"
            element={
              <ProtectedRoute>
                <SingleProject />
              </ProtectedRoute>
            }
          />
          <Route
            path="/categorie/:categorieName/:location"
            element={
              <ProtectedRoute>
                <SingeleCategorie />
              </ProtectedRoute>
            }
          />

          <Route
            path="/categorie/:categorieName"
            element={
              <ProtectedRoute>
                <SingeleCategorie />
              </ProtectedRoute>
            }
          />
          <Route path="newUser" element={<UserRegisterForm />} />
          <Route path="/profilePage" element={<ProfilePage />} />
          <Route path="reelsView" element={<ReelsViewer />} />
          <Route path="/saved" element={<Saved />} />
          <Route
            path="/pickers-and-movers"
            element={<PickersAndMoversForm />}
          />
          <Route
            path="/build-with-confidence"
            element={<BuildWithConfidence />}
          />
          <Route path="/loan-application" element={<LoanApplicationForm />} />
          <Route path="/my-requirements" element={<MyRequirementsForm />} />
          <Route path="/emi-calculator" element={<EmiCalculatorForm />} />
          <Route path="/add-project" element={<AddForms />} />
          <Route path="/add-reel" element={<PostReel />} />
          <Route
            path="/franchise/details"
            element={
              <>
                <FranchiseMapSection />
                <OwnersSection />
                <FranchiseFormSection />
              </>
            }
          />
          <Route path="/companyprofile" element={<CompanyProfilePage />} />
          <Route
            path="/companyprofile/:userId/"
            element={<CompanyProfilePage />}
          />
          <Route path="/all-projects" element={<AllProjectsPage />} />
          <Route path="/franchise" element={<FranchiseMain />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
