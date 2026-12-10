import { useEffect, useState } from "react";
import api from "../api";

const preferenceKeys = ["emailNotifications", "taskNotifications", "compactMode"];

export default function Settings() {
  const [profile, setProfile] = useState({ name: "", email: "" });
  const [password, setPassword] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [preferences, setPreferences] = useState(() => {
    const saved = JSON.parse(localStorage.getItem("pulseworksPreferences") || "{}");
    return {
      emailNotifications: saved.emailNotifications ?? true,
      taskNotifications: saved.taskNotifications ?? true,
      compactMode: saved.compactMode ?? false
    };
  });
  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/auth/me")
      .then((res) => setProfile({ name: res.data.user.name, email: res.data.user.email }))
      .catch((err) => setProfileMessage(err.response?.data?.message || "Unable to load profile"))
      .finally(() => setLoading(false));
  }, []);

  const saveProfile = async (event) => {
    event.preventDefault();
    setProfileMessage("");
    try {
      const res = await api.put("/api/auth/me", profile);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      window.dispatchEvent(new Event("userUpdated"));
      setProfileMessage("Profile updated successfully.");
    } catch (error) {
      setProfileMessage(error.response?.data?.message || "Unable to update profile.");
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setPasswordMessage("");
    if (password.newPassword !== password.confirmPassword) {
      setPasswordMessage("New passwords do not match.");
      return;
    }
    try {
      const res = await api.put("/api/auth/password", {
        currentPassword: password.currentPassword,
        newPassword: password.newPassword
      });
      setPassword({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPasswordMessage(res.data.message);
    } catch (error) {
      setPasswordMessage(error.response?.data?.message || "Unable to change password.");
    }
  };

  const savePreferences = () => {
    localStorage.setItem("pulseworksPreferences", JSON.stringify(preferences));
    document.body.classList.toggle("compact-mode", preferences.compactMode);
    setProfileMessage("Workspace preferences saved.");
  };

  const togglePreference = (key) => setPreferences((current) => ({ ...current, [key]: !current[key] }));

  useEffect(() => {
    document.body.classList.toggle("compact-mode", preferences.compactMode);
  }, [preferences.compactMode]);

  return (
    <section className="settings-page">
      <div className="page-heading">
        <div><p className="eyebrow">ACCOUNT</p><h1>Settings</h1><p className="page-subtitle">Manage your profile and workspace preferences.</p></div>
      </div>

      <div className="settings-grid">
        <article className="settings-card">
          <div className="settings-card-heading"><h2>Profile</h2><p>Update your personal account details.</p></div>
          {loading ? <div className="settings-loading">Loading profile...</div> : (
            <form onSubmit={saveProfile}>
              <label className="field"><span>Full name</span><input value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} required /></label>
              <label className="field"><span>Email address</span><input type="email" value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} required /></label>
              {profileMessage && <p className="settings-message">{profileMessage}</p>}
              <button className="primary-button" type="submit">Save profile</button>
            </form>
          )}
        </article>

        <article className="settings-card">
          <div className="settings-card-heading"><h2>Security</h2><p>Change the password used to sign in.</p></div>
          <form onSubmit={changePassword}>
            <label className="field"><span>Current password</span><input type="password" value={password.currentPassword} onChange={(event) => setPassword({ ...password, currentPassword: event.target.value })} required /></label>
            <label className="field"><span>New password</span><input type="password" value={password.newPassword} onChange={(event) => setPassword({ ...password, newPassword: event.target.value })} minLength={8} required /></label>
            <label className="field"><span>Confirm new password</span><input type="password" value={password.confirmPassword} onChange={(event) => setPassword({ ...password, confirmPassword: event.target.value })} minLength={8} required /></label>
            {passwordMessage && <p className="settings-message">{passwordMessage}</p>}
            <button className="secondary-button" type="submit">Change password</button>
          </form>
        </article>

        <article className="settings-card settings-preferences">
          <div className="settings-card-heading"><h2>Preferences</h2><p>Choose how PulseWorks behaves for you.</p></div>
          {preferenceKeys.map((key) => (
            <div className="preference-row" key={key}>
              <div>
                <strong>{key === "emailNotifications" ? "Email notifications" : key === "taskNotifications" ? "Task notifications" : "Compact mode"}</strong>
                <small>{key === "emailNotifications" ? "Receive important account updates" : key === "taskNotifications" ? "Show task activity notifications" : "Reduce spacing across workspace screens"}</small>
              </div>
              <button type="button" className={`toggle ${preferences[key] ? "on" : ""}`} onClick={() => togglePreference(key)} aria-label={`Toggle ${key}`} aria-pressed={preferences[key]}><span /></button>
            </div>
          ))}
          <button className="primary-button" type="button" onClick={savePreferences}>Save preferences</button>
        </article>
      </div>
    </section>
  );
}
