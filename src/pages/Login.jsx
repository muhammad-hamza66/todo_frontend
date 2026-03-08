import { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { authAPI, tokenUtils } from '../services/api';

/* ── Design tokens ── */
const C = {
    blue: '#4E598C',   // Dusk Blue   – headings, icons
    white: '#FFFFFF',   // White       – cards, inputs
    apricot: '#F9C784',   // Apricot Cream – soft bg, borders
    sandy: '#FCAF58',   // Sandy Brown – hover, secondary
    orange: '#FF8C42',   // Pumpkin Spice – CTA buttons
    bg: '#FFF8F0',   // warm off-white page bg
    text: '#2D2D3A',   // near-black body text
    muted: '#7B7D9A',   // muted labels
};

export default function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const [form, setForm] = useState({ email: '', password: '' });
    const [showPw, setShowPw] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        if (location.state?.message) {
            setSuccess(location.state.message);
            window.history.replaceState({}, document.title);
        }
    }, [location]);

    const handleChange = e => { setForm(p => ({ ...p, [e.target.name]: e.target.value })); setError(''); };

    const handleSubmit = async e => {
        e.preventDefault();
        if (!form.email || !form.password) return setError('Email and password are required');
        const emailOk = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(form.email);
        if (!emailOk) return setError('Please enter a valid email address');

        setLoading(true); setError(''); setSuccess('');
        try {
            const r = await authAPI.login(form);
            if (r.data.success && r.data.token) { tokenUtils.setToken(r.data.token); navigate('/dashboard'); }
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
        } finally { setLoading(false); }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', background: C.bg, fontFamily: "'Segoe UI',system-ui,sans-serif" }}>

            {/* ── Left decorative panel ── */}
            <div style={{
                display: 'none', flex: 1, background: `linear-gradient(145deg, ${C.blue} 0%, #3a4170 100%)`,
                alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 24, padding: 48
            }} className="auth-panel">
                <div style={{ width: 80, height: 80, borderRadius: 24, background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)' }}>
                    <svg width="40" height="40" fill="none" stroke={C.apricot} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                </div>
                <h2 style={{ color: C.white, fontWeight: 800, fontSize: 28, textAlign: 'center', margin: 0 }}>Todo Manager</h2>
                <p style={{ color: 'rgba(255,255,255,0.6)', textAlign: 'center', maxWidth: 260, lineHeight: 1.6, margin: 0 }}>Stay organised, hit your goals, and track every task with ease.</p>
                <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                    {[C.orange, C.sandy, C.apricot].map((c, i) => (
                        <div key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: c, opacity: i === 0 ? 1 : 0.5 }} />
                    ))}
                </div>
            </div>

            {/* ── Form panel ── */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
                <div style={{ width: '100%', maxWidth: 420 }}>

                    {/* Logo */}
                    <div style={{ textAlign: 'center', marginBottom: 36 }}>
                        <div style={{ width: 60, height: 60, borderRadius: 18, background: `linear-gradient(135deg, ${C.orange}, ${C.sandy})`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16, boxShadow: '0 8px 24px rgba(255,140,66,0.35)' }}>
                            <svg width="28" height="28" fill="none" stroke={C.white} viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                            </svg>
                        </div>
                        <h1 style={{ fontSize: 28, fontWeight: 800, color: C.blue, margin: '0 0 6px' }}>Welcome Back</h1>
                        <p style={{ color: C.muted, margin: 0, fontSize: 14 }}>Sign in to your account</p>
                    </div>

                    {/* Card */}
                    <div style={{ background: C.white, borderRadius: 20, padding: '36px 32px', boxShadow: '0 4px 32px rgba(78,89,140,0.08)', border: `1px solid ${C.apricot}` }}>

                        {success && (
                            <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 12, padding: '12px 16px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#15803d' }}>
                                {success}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                            {/* Email */}
                            <Field label="Email Address" icon="">
                                <input
                                    type="email" name="email" value={form.email}
                                    onChange={handleChange} placeholder="Enter your email"
                                    style={inputStyle}
                                    onFocus={e => e.target.style.borderColor = C.sandy}
                                    onBlur={e => e.target.style.borderColor = C.apricot}
                                />
                            </Field>

                            {/* Password */}
                            <Field label="Password" icon="">
                                <div style={{ position: 'relative' }}>
                                    <input
                                        type={showPw ? 'text' : 'password'} name="password" value={form.password}
                                        onChange={handleChange} placeholder="Enter your password"
                                        style={{ ...inputStyle, paddingRight: 44 }}
                                        onFocus={e => e.target.style.borderColor = C.sandy}
                                        onBlur={e => e.target.style.borderColor = C.apricot}
                                    />
                                    <button type="button" onClick={() => setShowPw(v => !v)}
                                        style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: C.muted, fontSize: 14 }}>
                                        {showPw ? '' : ''}
                                    </button>
                                </div>
                            </Field>

                            {error && <ErrorBanner msg={error} />}

                            <button type="submit" disabled={loading}
                                style={{ ...btnStyle, opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
                                {loading ? 'Signing in...' : 'Sign In →'}
                            </button>
                        </form>

                        <div style={{ marginTop: 24, paddingTop: 20, borderTop: `1px solid ${C.apricot}`, textAlign: 'center', fontSize: 13, color: C.muted }}>
                            Don't have an account?{' '}
                            <Link to="/register" style={{ color: C.orange, fontWeight: 700, textDecoration: 'none' }}>Create account</Link>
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

/* ── Shared sub-components ── */
const C2 = { blue: '#4E598C', apricot: '#F9C784', sandy: '#FCAF58', orange: '#FF8C42', muted: '#7B7D9A' };

function Field({ label, icon, children }) {
    return (
        <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: C2.blue, marginBottom: 6, letterSpacing: 0.3 }}>
                <span style={{ marginRight: 5 }}>{icon}</span>{label}
            </label>
            {children}
        </div>
    );
}

function ErrorBanner({ msg }) {
    return (
        <div style={{ background: '#fff5f5', border: '1px solid #fca5a5', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#dc2626', display: 'flex', alignItems: 'center', gap: 8 }}>
            ⚠️ {msg}
        </div>
    );
}

const inputStyle = {
    width: '100%', padding: '11px 14px', border: `1.5px solid #F9C784`, borderRadius: 12,
    fontSize: 13, outline: 'none', background: '#FAFAFA', color: '#2D2D3A',
    transition: 'border-color 0.2s', boxSizing: 'border-box',
};

const btnStyle = {
    width: '100%', padding: '13px', borderRadius: 12,
    background: 'linear-gradient(135deg, #FF8C42, #FCAF58)',
    color: '#fff', fontWeight: 800, fontSize: 14, border: 'none',
    boxShadow: '0 4px 16px rgba(255,140,66,0.35)',
    transition: 'all 0.2s', letterSpacing: 0.3
};
