import { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI, uploadAPI } from '../services/api';

/* ── Design tokens ── */
const C = {
    blue: '#4E598C',
    white: '#FFFFFF',
    apricot: '#F9C784',
    sandy: '#FCAF58',
    orange: '#FF8C42',
    bg: '#FFF8F0',
    text: '#2D2D3A',
    muted: '#7B7D9A',
};

const inputStyle = {
    width: '100%', padding: '11px 14px', border: `1.5px solid ${C.apricot}`, borderRadius: 12,
    fontSize: 13, outline: 'none', background: '#FAFAFA', color: C.text,
    transition: 'border-color 0.2s', boxSizing: 'border-box',
};

const btnStyle = {
    width: '100%', padding: '13px', borderRadius: 12,
    background: `linear-gradient(135deg, ${C.orange}, ${C.sandy})`,
    color: '#fff', fontWeight: 800, fontSize: 14, border: 'none',
    boxShadow: '0 4px 16px rgba(255,140,66,0.35)', transition: 'all 0.2s', letterSpacing: 0.3
};

function Field({ label, icon, children }) {
    return (
        <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: C.blue, marginBottom: 6, letterSpacing: 0.3 }}>
                <span style={{ marginRight: 5 }}>{icon}</span>{label}
            </label>
            {children}
        </div>
    );
}

export default function Register() {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
    const [profileFile, setProfileFile] = useState(null);
    const [profilePreview, setProfilePreview] = useState(null);
    const [showPw, setShowPw] = useState(false);
    const [showCPw, setShowCPw] = useState(false);
    const [loading, setLoading] = useState(false);
    const [uploadingPhoto, setUploadingPhoto] = useState(false);
    const [error, setError] = useState('');

    const handleChange = e => { setForm(p => ({ ...p, [e.target.name]: e.target.value })); setError(''); };

    const handleFileChange = e => {
        const file = e.target.files[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) return setError('Please select a valid image file');
        if (file.size > 5 * 1024 * 1024) return setError('Image must be smaller than 5MB');
        setProfileFile(file);
        setProfilePreview(URL.createObjectURL(file));
        setError('');
    };

    const validateForm = () => {
        if (!form.username || !form.email || !form.password) return setError('All fields are required'), false;
        if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(form.email)) return setError('Invalid email address'), false;
        if (form.password.length < 6) return setError('Password must be at least 6 characters'), false;
        if (form.confirmPassword && form.password !== form.confirmPassword) return setError('Passwords do not match'), false;
        return true;
    };

    const handleSubmit = async e => {
        e.preventDefault();
        if (!validateForm()) return;
        setLoading(true); setError('');

        let profileImageUrl = null;
        try {
            if (profileFile) {
                setUploadingPhoto(true);
                const fd = new FormData();
                fd.append('image', profileFile);
                const up = await uploadAPI.uploadImage(fd);
                if (up.data.success) profileImageUrl = up.data.imageUrl;
                setUploadingPhoto(false);
            }
            const r = await authAPI.register({ ...form, profileImage: profileImageUrl });
            if (r.data.success) navigate('/login', { state: { message: 'Account created! Please sign in.' } });
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        } finally { setLoading(false); setUploadingPhoto(false); }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', background: C.bg, fontFamily: "'Segoe UI',system-ui,sans-serif" }}>

            {/* ── Left brand panel ── */}
            <div style={{
                display: 'none', flex: '0 0 380px', background: `linear-gradient(145deg, ${C.blue} 0%, #3a4170 100%)`,
                alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 20, padding: 48
            }} className="auth-panel">
                <div style={{ width: 80, height: 80, borderRadius: 24, background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="40" height="40" fill="none" stroke={C.apricot} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                    </svg>
                </div>
                <h2 style={{ color: C.white, fontWeight: 800, fontSize: 26, textAlign: 'center', margin: 0 }}>Join Todo Manager</h2>
                <p style={{ color: 'rgba(255,255,255,0.6)', textAlign: 'center', maxWidth: 260, lineHeight: 1.6, margin: 0, fontSize: 14 }}>Create your free account and start organising your tasks like a pro.</p>
                <div style={{ width: '100%', marginTop: 24 }}>
                    {['Free forever', ' Secure & private', ' Works everywhere'].map(t => (
                        <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', color: 'rgba(255,255,255,0.8)', fontSize: 13, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>{t}</div>
                    ))}
                </div>
            </div>

            {/* ── Form panel ── */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px 24px' }}>
                <div style={{ width: '100%', maxWidth: 440 }}>

                    {/* Logo */}
                    <div style={{ textAlign: 'center', marginBottom: 28 }}>
                        <div style={{ width: 56, height: 56, borderRadius: 16, background: `linear-gradient(135deg, ${C.orange}, ${C.sandy})`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14, boxShadow: '0 8px 24px rgba(255,140,66,0.35)' }}>
                            <svg width="26" height="26" fill="none" stroke={C.white} viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                            </svg>
                        </div>
                        <h1 style={{ fontSize: 26, fontWeight: 800, color: C.blue, margin: '0 0 4px' }}>Create Account</h1>
                        <p style={{ color: C.muted, margin: 0, fontSize: 13 }}>Fill in the details below to get started</p>
                    </div>

                    {/* Card */}
                    <div style={{ background: C.white, borderRadius: 20, padding: '32px 28px', boxShadow: '0 4px 32px rgba(78,89,140,0.08)', border: `1px solid ${C.apricot}` }}>

                        {/* Profile photo */}
                        <div style={{ textAlign: 'center', marginBottom: 24 }}>
                            <div
                                onClick={() => fileInputRef.current.click()}
                                style={{ width: 88, height: 88, borderRadius: '50%', margin: '0 auto 10px', cursor: 'pointer', overflow: 'hidden', border: `3px solid ${profilePreview ? C.orange : C.apricot}`, boxShadow: profilePreview ? '0 4px 16px rgba(255,140,66,0.3)' : 'none', background: '#f9fafb', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}
                            >
                                {profilePreview ? (
                                    <img src={profilePreview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <div style={{ textAlign: 'center' }}>
                                        <div style={{ fontSize: 26 }}>📷</div>
                                        <div style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>Add photo</div>
                                    </div>
                                )}
                            </div>
                            {profilePreview && (
                                <button type="button" onClick={() => { setProfileFile(null); setProfilePreview(null); }}
                                    style={{ fontSize: 11, color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
                                    Remove photo
                                </button>
                            )}
                            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
                        </div>

                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            <Field label="Username" icon="">
                                <input type="text" name="username" value={form.username} onChange={handleChange}
                                    placeholder="Choose a username" style={inputStyle}
                                    onFocus={e => e.target.style.borderColor = C.sandy}
                                    onBlur={e => e.target.style.borderColor = C.apricot} />
                            </Field>

                            <Field label="Email Address" icon="">
                                <input type="email" name="email" value={form.email} onChange={handleChange}
                                    placeholder="Enter your email" style={inputStyle}
                                    onFocus={e => e.target.style.borderColor = C.sandy}
                                    onBlur={e => e.target.style.borderColor = C.apricot} />
                            </Field>

                            <Field label="Password" icon="">
                                <div style={{ position: 'relative' }}>
                                    <input type={showPw ? 'text' : 'password'} name="password" value={form.password}
                                        onChange={handleChange} placeholder="At least 6 characters"
                                        style={{ ...inputStyle, paddingRight: 44 }}
                                        onFocus={e => e.target.style.borderColor = C.sandy}
                                        onBlur={e => e.target.style.borderColor = C.apricot} />
                                    <button type="button" onClick={() => setShowPw(v => !v)}
                                        style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: C.muted, fontSize: 14 }}>
                                        {showPw ? '' : ''}
                                    </button>
                                </div>
                            </Field>

                            <Field label="Confirm Password" icon="">
                                <div style={{ position: 'relative' }}>
                                    <input type={showCPw ? 'text' : 'password'} name="confirmPassword" value={form.confirmPassword}
                                        onChange={handleChange} placeholder="Repeat your password"
                                        style={{ ...inputStyle, paddingRight: 44 }}
                                        onFocus={e => e.target.style.borderColor = C.sandy}
                                        onBlur={e => e.target.style.borderColor = C.apricot} />
                                    <button type="button" onClick={() => setShowCPw(v => !v)}
                                        style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: C.muted, fontSize: 14 }}>
                                        {showCPw ? '' : ''}
                                    </button>
                                </div>
                            </Field>

                            {error && (
                                <div style={{ background: '#fff5f5', border: '1px solid #fca5a5', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#dc2626', display: 'flex', alignItems: 'center', gap: 8 }}>
                                     {error}
                                </div>
                            )}

                            <button type="submit" disabled={loading || uploadingPhoto}
                                style={{ ...btnStyle, marginTop: 4, opacity: (loading || uploadingPhoto) ? 0.7 : 1, cursor: (loading || uploadingPhoto) ? 'not-allowed' : 'pointer' }}>
                                {uploadingPhoto ? ' Uploading photo...' : loading ? ' Creating account...' : 'Create Account →'}
                            </button>
                        </form>

                        <div style={{ marginTop: 20, paddingTop: 18, borderTop: `1px solid ${C.apricot}`, textAlign: 'center', fontSize: 13, color: C.muted }}>
                            Already have an account?{' '}
                            <Link to="/login" style={{ color: C.orange, fontWeight: 700, textDecoration: 'none' }}>Sign In</Link>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                @media(min-width:900px){ .auth-panel{ display:flex !important; } }
                input::placeholder{ color:#b8bac8; }
            `}</style>
        </div>
    );
}
