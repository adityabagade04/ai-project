import React, { useState } from 'react';
import { X, Mail, Lock, Loader } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';

export default function LoginModal({ onClose }) {
  const [tab, setTab] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [gender, setGender] = useState('');
  const [bloodType, setBloodType] = useState('');
  const [allergies, setAllergies] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    if (tab === 'register' && (!name.trim() || !dateOfBirth.trim() || !height.trim())) {
      toast.error('Please fill in name, date of birth, and height.');
      return;
    }
    setLoading(true);
    try {
      if (tab === 'login') {
        await login(email.trim(), password);
        toast.success('Welcome back! Your sessions are now saved.');
      } else {
        await register({
          email: email.trim(),
          password,
          name: name.trim(),
          date_of_birth: dateOfBirth.trim(),
          height: height.trim(),
          weight: weight.trim() || undefined,
          gender: gender.trim() || undefined,
          blood_type: bloodType.trim() || undefined,
          allergies: allergies.trim() || undefined,
        });
        toast.success('Account created! Your sessions will be saved automatically.');
      }
      onClose();
    } catch (err) {
      const msg = err.response?.data?.detail || 'Something went wrong. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div>
            <div className="modal-title">
              {tab === 'login' ? 'Welcome back' : 'Create account'}
            </div>
            <div className="modal-subtitle">
              {tab === 'login'
                ? 'Sign in to save your reports & history'
                : 'Register to save your health data securely'}
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="modal-tabs">
            <button className={`modal-tab${tab === 'login' ? ' active' : ''}`} onClick={() => setTab('login')}>
              Login
            </button>
            <button className={`modal-tab${tab === 'register' ? ' active' : ''}`} onClick={() => setTab('register')}>
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email address</label>
              <input
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
              />
            </div>
            {tab === 'register' && (
              <>
                <div className="form-group">
                  <label className="form-label">Full name <span style={{ color: 'var(--error)' }}>*</span></label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Date of birth <span style={{ color: 'var(--error)' }}>*</span></label>
                  <input
                    type="date"
                    className="form-input"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Height <span style={{ color: 'var(--error)' }}>*</span></label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. 170 cm or 5'7&quot;"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Weight (optional)</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. 70 kg"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Gender (optional)</label>
                  <select
                    className="form-input"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                  >
                    <option value="">Select</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                    <option value="prefer_not_to_say">Prefer not to say</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Blood type (optional)</label>
                  <select
                    className="form-input"
                    value={bloodType}
                    onChange={(e) => setBloodType(e.target.value)}
                  >
                    <option value="">Select</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Allergies (optional)</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Penicillin, peanuts"
                    value={allergies}
                    onChange={(e) => setAllergies(e.target.value)}
                  />
                </div>
              </>
            )}
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                placeholder={tab === 'register' ? 'Min. 6 characters' : 'Your password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>

            <button type="submit" className="modal-submit-btn" disabled={loading}>
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <Loader size={14} style={{ animation: 'spin 0.8s linear infinite' }} />
                  {tab === 'login' ? 'Signing in...' : 'Creating account...'}
                </span>
              ) : (
                tab === 'login' ? 'Sign In' : 'Create Account'
              )}
            </button>
          </form>

          <p className="modal-guest-note">
            You can always use MediAssist without an account.{' '}
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', padding: 0, font: 'inherit', fontSize: 12 }}>
              Continue as guest →
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
