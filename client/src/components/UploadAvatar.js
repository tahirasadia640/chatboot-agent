import React, { useState } from "react";
import axios from "axios";

const UploadAvatar = ({ userId, onUpload }) => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem("token");


  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile)); // show preview
  };

  const handleUpload = async () => {
    if (!file) return alert("Please select an image first");
    setLoading(true);

    const formData = new FormData();
    formData.append("avatar", file);

    try {
      const res = await axios.post("http://localhost:5000/auth/upload-avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        Authorization: `Bearer ${token}`, // ✅ send token instead of userId
      });

      alert("Avatar uploaded successfully!");
      onUpload(res.data.avatar); // update parent component
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ textAlign: "center", marginTop: 20 }}>
      <input type="file" accept="image/*" onChange={handleFileChange} />
      {preview && (
        <div style={{ marginTop: 10 }}>
          <img
            src={preview}
            alt="Avatar preview"
            style={{ width: 100, height: 100, borderRadius: "50%", objectFit: "cover" }}
          />
        </div>
      )}
      <button onClick={handleUpload} disabled={loading} style={{ marginTop: 10 }}>
        {loading ? "Uploading..." : "Upload Avatar"}
      </button>
    </div>
  );
};

export default UploadAvatar;
