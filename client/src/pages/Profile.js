import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Profile.css";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState(localStorage.getItem("userAvatar") || ""); // ✅ Load from localStorage
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  // ✅ Fetch user info from backend
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get("http://localhost:5000/auth/me", {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });
        localStorage.setItem("avatar", response.data.avatar);

        setUser(response.data);

        // ✅ If user has an avatar and not already stored
        if (response.data.avatar) {
          const fullUrl = `http://localhost:5000${response.data.avatar}`;
          setPreview(fullUrl);
          localStorage.setItem("userAvatar", fullUrl); // save it
        }
      } catch (error) {
        console.error("Failed to fetch user:", error);
      }
    };

    fetchUser();
  }, [token]);

  // ✅ Handle file input
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatar(file);
      setPreview(URL.createObjectURL(file)); // Temporary preview
    }
  };

  // ✅ Upload avatar and save URL in localStorage
  const handleUpload = async () => {
    if (!avatar) return alert("Please select an image!");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("avatar", avatar);

      const response = await axios.post(
        "http://localhost:5000/auth/upload-avatar",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const fullUrl = `http://localhost:5000${response.data.avatar}`;
      localStorage.setItem("userAvatar", fullUrl); // ✅ Save to localStorage
      setPreview(fullUrl);
      setUser((prev) => ({ ...prev, avatar: response.data.avatar }));
      alert("Avatar uploaded successfully!");
    } catch (error) {
      console.error("Upload failed:", error);
      alert("Upload failed");
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <h3>Loading profile...</h3>;

  return (
    <div className="profile-container">
      <div className="profile-card">
        <h2>My Profile</h2>

        <div className="avatar-wrapper">
          <img
            src={preview || "https://via.placeholder.com/120"}
            alt="avatar"
            className="avatar"
          />
        </div>

        <h3>{user.name}</h3>
        <p>{user.email}</p>

        <div className="upload-section">
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            id="fileInput"
            className="file-input"
          />
          <label htmlFor="fileInput" className="file-label">
            Choose Image
          </label>

          <button
            onClick={handleUpload}
            disabled={loading}
            className="upload-btn mx-2"
          >
            {loading ? "Uploading..." : "Upload Avatar"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
