import { useState, useEffect } from 'react';
import { Mail } from 'lucide-react';
import { api } from '../services/api.js';
import { useApp } from '../services/AppContext.jsx';
import Avatar from '../components/Avatar.jsx';
import Button from '../components/Button.jsx';
import Loader from '../components/Loader.jsx';

export default function Profile() {
  const { updateUser, showToast } = useApp();
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState('');
  const [profileInfo, setProfileInfo] = useState('');
  const [saving, setSaving] = useState(false);

  // Get the profile from the backend
  useEffect(() => {
    api('/users/profile')
      .then((data) => {
        setProfile(data);
        setName(data.name);
        setProfileInfo(data.profileInfo || '');
      })
      .catch((err) => showToast(err.message, 'error'));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) return showToast('Name cannot be empty', 'error');
    setSaving(true);
    try {
      const data = await api('/users/profile', { method: 'PUT', body: { name, profileInfo } });
      setProfile(data);
      updateUser(data); // update the name shown in the sidebar and top bar
      showToast('Profile updated!');
    } catch (err) {
      showToast(err.message, 'error');
    }
    setSaving(false);
  };

  if (!profile) return <Loader text="Loading profile..." />;

  return (
    <div>
      <div className="page-head"><div><h1>Profile</h1></div></div>
      <div className="profile-layout">
        <div className="profile-card">
          <Avatar name={profile.name} size={96} />
          <h2>{profile.name}</h2>
          <p className="muted"><Mail size={15} /> {profile.email}</p>
          <span className={'badge badge-' + profile.role}>{profile.role === 'teacher' ? 'Teacher' : 'Student'}</span>
          {profile.profileInfo && <p className="profile-info">{profile.profileInfo}</p>}
        </div>
        <form className="form-card" onSubmit={handleSave}>
          <h3>Edit profile</h3>
          <div className="form-group">
            <label>Full Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Email (cannot be changed)</label>
            <input value={profile.email} disabled />
          </div>
          <div className="form-group">
            <label>Profile Information</label>
            <textarea rows="4" value={profileInfo} onChange={(e) => setProfileInfo(e.target.value)} placeholder="Tell others a little about yourself" />
          </div>
          <Button loading={saving} loadingText="Saving..." type="submit">Save Changes</Button>
        </form>
      </div>
    </div>
  );
}
