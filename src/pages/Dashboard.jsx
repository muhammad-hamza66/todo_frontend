import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { userAPI, todoAPI, tokenUtils } from '../services/api';
import TodoForm from '../components/TodoForm';
import TodoList from '../components/TodoList';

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

/* ── Decode JWT without any library ── */
const decodeToken = (token) => {
    try {
        const b64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        return JSON.parse(window.atob(b64));
    } catch { return null; }
};

const fmt = (d) => new Date(d * 1000).toLocaleString('en-US', {
    month: 'numeric', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
});

const fmtDate = (d) => new Date(d).toLocaleDateString('en-US', {
    month: 'numeric', day: 'numeric', year: 'numeric'
});

export default function Dashboard() {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [todos, setTodos] = useState([]);
    const [loadingUsers, setLoadingUsers] = useState(true);
    const [loadingTodos, setLoadingTodos] = useState(true);
    const [search, setSearch] = useState('');
    const [selected, setSelected] = useState(null);   // user detail drawer
    const [showTasks, setShowTasks] = useState(false); // toggle tasks panel
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false); // logout confirmation modal

    const token = tokenUtils.getToken();
    const me = decodeToken(token);

    useEffect(() => { fetchUsers(); fetchTodos(); }, []);

    const fetchUsers = async () => {
        setLoadingUsers(true);
        try {
            const r = await userAPI.getAllUsers();
            if (r.data.success) setUsers(r.data.users);
        } catch (e) { console.error(e); }
        finally { setLoadingUsers(false); }
    };

    const fetchTodos = async () => {
        setLoadingTodos(true);
        try {
            const r = await todoAPI.getTodos();
            if (r.data.success) setTodos(r.data.todos);
        } catch (e) { console.error(e); }
        finally { setLoadingTodos(false); }
    };

    const handleAdd = async (d) => { const r = await todoAPI.createTodo(d); if (r.data.success) setTodos(p => [r.data.todo, ...p]); };
    const handleUpdate = async (id, d) => { const r = await todoAPI.updateTodo(id, d); if (r.data.success) setTodos(p => p.map(t => t._id === id ? r.data.todo : t)); };
    const handleDelete = async (id) => { if (window.confirm('Delete this task?')) { const r = await todoAPI.deleteTodo(id); if (r.data.success) setTodos(p => p.filter(t => t._id !== id)); } };

    const handleDeleteUser = async (id) => {
        if (!window.confirm('Permanently delete this user?')) return;
        try {
            await userAPI.deleteUser(id);
            setUsers(p => p.filter(u => u._id !== id));
            setSelected(null);
        } catch (e) { alert(e.response?.data?.message || 'Failed to delete user'); }
    };

    const handleLogout = () => setShowLogoutConfirm(true);

    const confirmLogout = () => {
        tokenUtils.removeToken();
        navigate('/login');
    };

    const filtered = users.filter(u =>
        u.username.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
    );

    /* ── avatar gradient colors using palette ── */
    const gc = [C.orange, C.blue, C.sandy, '#6b79b0', '#e07028', '#3a4170'];

    return (
        <div style={{ minHeight: '100vh', background: C.bg, fontFamily: "'Segoe UI', system-ui, sans-serif" }}>

            {/* ══════ TOP NAV ══════ */}
            <div style={{ background: C.white, borderBottom: `1px solid ${C.apricot}`, padding: '0 32px', height: 64, display: 'flex', alignItems: 'center', gap: 16, position: 'sticky', top: 0, zIndex: 50 }}>
                {/* Logo + title */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: `linear-gradient(135deg,${C.orange},${C.sandy})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <svg width="18" height="18" fill="none" stroke="#fff" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </div>
                    <span style={{ fontWeight: 800, fontSize: 20, color: C.blue }}>Users Dashboard</span>
                    <span style={{ background: '#FFF0E0', color: C.orange, fontSize: 12, fontWeight: 700, padding: '2px 10px', borderRadius: 20, marginLeft: 4 }}>
                        {users.length}/{users.length}
                    </span>
                </div>

                {/* Search */}
                <div style={{ flex: 1, maxWidth: 340, marginLeft: 'auto', position: 'relative' }}>
                    <svg style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} width="15" height="15" fill="none" stroke="#9ca3af" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search by name or email..."
                        style={{ width: '100%', paddingLeft: 36, paddingRight: 16, paddingTop: 8, paddingBottom: 8, border: `1.5px solid ${C.apricot}`, borderRadius: 10, fontSize: 13, outline: 'none', background: '#f9fafb', boxSizing: 'border-box' }}
                    />
                </div>

                {/* Tasks toggle */}
                <button
                    onClick={() => setShowTasks(v => !v)}
                    style={{ padding: '8px 18px', borderRadius: 10, border: `1.5px solid ${C.sandy}`, background: showTasks ? '#FFF0E0' : C.white, color: C.orange, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
                >
                    {showTasks ? '✕ Tasks' : 'My Tasks'}
                </button>

                {/* Logout — orange contrast */}
                <button
                    onClick={handleLogout}
                    style={{ padding: '8px 22px', borderRadius: 10, background: `linear-gradient(135deg,${C.blue},#3a4170)`, color: '#fff', fontWeight: 700, fontSize: 13, border: 'none', cursor: 'pointer', boxShadow: '0 2px 8px rgba(78,89,140,0.3)' }}
                >
                    Logout
                </button>
            </div>

            <div style={{ padding: '28px 32px', maxWidth: 1300, margin: '0 auto' }}>

                {/* ══════ CURRENT USER INFO ══════ */}
                {me && (
                    <div style={{ background: '#fff', border: `1px solid ${C.apricot}`, borderRadius: 16, padding: '20px 24px', marginBottom: 28, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                        <p style={{ fontWeight: 700, fontSize: 13, color: C.blue, marginBottom: 14, letterSpacing: 0.3 }}>Current User</p>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }}>
                            {[
                                { icon: '', label: 'Name', val: me.username },
                                { icon: '', label: 'Email', val: me.email },
                                { icon: '', label: 'Username', val: me.username },
                                { icon: '', label: 'User ID', val: me.userId },
                                { icon: '', label: 'Issued At', val: fmt(me.iat) },
                                { icon: '', label: 'Expires At', val: fmt(me.exp) },
                            ].map(({ icon, label, val }) => (
                                <div key={label} style={{ background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 10, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <span style={{ fontSize: 14 }}>{icon}</span>
                                    <span style={{ fontSize: 12, color: '#6b7280' }}>{label}:</span>
                                    <span style={{ fontSize: 12, fontWeight: 600, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{val}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ══════ TASKS PANEL (collapsible) ══════ */}
                {showTasks && (
                    <div style={{ background: '#fff', border: `1px solid ${C.apricot}`, borderRadius: 16, padding: 24, marginBottom: 28, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
                            <div style={{ width: 32, height: 32, borderRadius: 8, background: `linear-gradient(135deg,${C.orange},${C.sandy})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <svg width="16" height="16" fill="none" stroke="#fff" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                            </div>
                            <h2 style={{ fontWeight: 800, fontSize: 18, color: C.blue }}>My Tasks</h2>
                            <span style={{ marginLeft: 'auto', background: '#FFF0E0', color: C.orange, fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, border: `1px solid ${C.apricot}` }}>{todos.length} total</span>
                        </div>
                        <TodoForm onAdd={handleAdd} />
                        <TodoList todos={todos} onUpdate={handleUpdate} onDelete={handleDelete} loading={loadingTodos} />
                    </div>
                )}

                {/* ══════ USER CARDS GRID ══════ */}
                <div style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 4, height: 18, background: `linear-gradient(180deg,${C.orange},${C.sandy})`, borderRadius: 4 }}></div>
                    <span style={{ fontWeight: 700, fontSize: 14, color: C.blue }}>All Members</span>
                    <span style={{ fontSize: 12, color: '#6b7280', marginLeft: 4 }}>{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
                </div>

                {loadingUsers ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
                        <div style={{ width: 40, height: 40, border: `4px solid ${C.apricot}`, borderTopColor: C.orange, borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}></div>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))', gap: 16 }}>
                        {filtered.map((user, idx) => (
                            <UserCard
                                key={user._id}
                                user={user}
                                color={gc[idx % gc.length]}
                                onClick={() => setSelected(user)}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* ══════ DETAIL DRAWER ══════ */}
            {selected && (
                <DetailDrawer
                    user={selected}
                    onClose={() => setSelected(null)}
                    onDelete={() => handleDeleteUser(selected._id)}
                />
            )}

            {/* ══════ LOGOUT CONFIRMATION ══════ */}
            {showLogoutConfirm && (
                <LogoutModal onClose={() => setShowLogoutConfirm(false)} onConfirm={confirmLogout} />
            )}

            <style>{`@keyframes spin{to{transform:rotate(360deg)}} @keyframes slideIn{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}`}</style>
        </div>
    );
}

/* ── User Card ── */
function UserCard({ user, color, onClick }) {
    const [hov, setHov] = useState(false);
    return (
        <div
            onClick={onClick}
            onMouseEnter={() => setHov(true)}
            onMouseLeave={() => setHov(false)}
            style={{
                background: '#fff',
                border: hov ? `1.5px solid ${C.sandy}` : `1px solid ${C.apricot}`,
                borderRadius: 16,
                padding: '20px 18px 16px',
                cursor: 'pointer',
                transition: 'all 0.18s',
                boxShadow: hov ? `0 8px 24px ${C.sandy}30` : '0 1px 4px rgba(0,0,0,0.04)',
                transform: hov ? 'translateY(-2px)' : 'none',
            }}
        >
            {/* Avatar + name row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                {user.profileImage ? (
                    <img src={user.profileImage} alt={user.username}
                        style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover', border: `2px solid ${C.apricot}` }} />
                ) : (
                    <div style={{ width: 52, height: 52, borderRadius: '50%', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 20, flexShrink: 0 }}>
                        {user.username.charAt(0).toUpperCase()}
                    </div>
                )}
                <div style={{ overflow: 'hidden' }}>
                    <p style={{ fontWeight: 700, fontSize: 14, color: C.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.username}</p>
                    <p style={{ fontSize: 11, color: '#6b7280', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</p>
                </div>
            </div>
            {/* Footer badges */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ background: '#FFF0E0', color: C.orange, fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 20, border: `1px solid ${C.apricot}`, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ color }}>@</span>{user.username}
                </span>
                <span style={{ fontSize: 10, color: '#9ca3af', display: 'flex', alignItems: 'center', gap: 3 }}>
                    <span></span>Joined: {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric' })}
                </span>
            </div>
        </div>
    );
}

/* ── Detail Drawer ── */
function DetailDrawer({ user, onClose, onDelete }) {
    return (
        <>
            {/* Backdrop */}
            <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.2)', zIndex: 100 }} />
            {/* Panel */}
            <div style={{
                position: 'fixed', top: 0, right: 0, height: '100vh', width: 320,
                background: '#fff', zIndex: 101, boxShadow: '-4px 0 24px rgba(0,0,0,0.12)',
                display: 'flex', flexDirection: 'column', animation: 'slideIn 0.22s ease',
            }}>
                {/* Header */}
                <div style={{ padding: '24px 24px 18px', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        {user.profileImage ? (
                            <img src={user.profileImage} alt={user.username}
                                style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover', border: `2px solid ${C.apricot}` }} />
                        ) : (
                            <div style={{ width: 52, height: 52, borderRadius: '50%', background: `linear-gradient(135deg,${C.orange},${C.sandy})`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 20 }}>
                                {user.username.charAt(0).toUpperCase()}
                            </div>
                        )}
                        <div>
                            <p style={{ fontWeight: 800, fontSize: 15, color: C.text }}>{user.username}</p>
                            <p style={{ fontSize: 12, color: '#6b7280' }}>{user.email}</p>
                        </div>
                    </div>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', fontSize: 18, lineHeight: 1 }}>✕</button>
                </div>

                {/* Body */}
                <div style={{ padding: '20px 24px', flex: 1, overflowY: 'auto' }}>
                    <p style={{ fontWeight: 700, fontSize: 11, color: C.orange, marginBottom: 14, textTransform: 'uppercase', letterSpacing: 0.8 }}>User Details</p>
                    {[
                        { icon: '', label: 'Email', val: user.email },
                        { icon: '', label: 'Username', val: user.username },
                        { icon: '', label: 'Joined', val: new Date(user.createdAt).toLocaleString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) },
                        { icon: '', label: 'Last Updated', val: new Date(user.updatedAt).toLocaleString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) },
                    ].map(({ icon, label, val }) => (
                        <div key={label} style={{ marginBottom: 16 }}>
                            <p style={{ fontSize: 11, color: '#9ca3af', marginBottom: 3, display: 'flex', alignItems: 'center', gap: 5 }}>
                                <span>{icon}</span>{label}
                            </p>
                            <p style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{val}</p>
                        </div>
                    ))}
                </div>

                {/* Footer buttons */}
                <div style={{ padding: '16px 24px', borderTop: '1px solid #f3f4f6', display: 'flex', gap: 10 }}>
                    <button
                        style={{ flex: 1, padding: '9px 0', borderRadius: 10, border: `1.5px solid ${C.sandy}`, background: '#FFF0E0', color: C.orange, fontWeight: 700, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                    >
                        Edit
                    </button>
                    <button
                        onClick={onDelete}
                        style={{ flex: 1, padding: '9px 0', borderRadius: 10, border: '1.5px solid #fca5a5', background: '#fff5f5', color: '#ef4444', fontWeight: 700, fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                    >
                        Delete
                    </button>
                </div>
            </div>
        </>
    );
}
/* ── Logout Modal ── */
function LogoutModal({ onClose, onConfirm }) {
    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(45,45,58,0.4)', backdropFilter: 'blur(3px)', animation: 'fadeIn 0.2s ease' }} />
            <div style={{ position: 'relative', background: '#fff', borderRadius: 24, padding: 32, width: '100%', maxWidth: 360, boxShadow: '0 20px 48px rgba(0,0,0,0.12)', animation: 'popIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)', transformOrigin: 'center center' }}>
                <div style={{ width: 64, height: 64, borderRadius: 20, background: '#FFF0E0', color: C.orange, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, margin: '0 auto 20px' }}>
                    
                </div>
                <h3 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 800, color: C.blue, textAlign: 'center' }}>Logging Out?</h3>
                <p style={{ margin: '0 0 24px', fontSize: 14, color: '#6b7280', textAlign: 'center', lineHeight: 1.5 }}>
                    Are you sure you want to end your session? You'll need to sign in again to access the dashboard.
                </p>
                <div style={{ display: 'flex', gap: 12 }}>
                    <button onClick={onClose} style={{ flex: 1, padding: '12px', borderRadius: 12, border: 'none', background: '#f3f4f6', color: '#4b5563', fontSize: 13, fontWeight: 700, cursor: 'pointer', transition: 'background 0.2s' }} onMouseEnter={e => e.target.style.background = '#e5e7eb'} onMouseLeave={e => e.target.style.background = '#f3f4f6'}>
                        Cancel
                    </button>
                    <button onClick={onConfirm} style={{ flex: 1, padding: '12px', borderRadius: 12, border: 'none', background: `linear-gradient(135deg,${C.orange},${C.sandy})`, color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 12px rgba(255,140,66,0.3)', transition: 'transform 0.2s' }} onMouseEnter={e => e.target.style.transform = 'translateY(-1px)'} onMouseLeave={e => e.target.style.transform = 'none'}>
                        Logout
                    </button>
                </div>
            </div>
            <style>{`
                @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
                @keyframes popIn { from { opacity: 0; transform: scale(0.95) } to { opacity: 1; transform: scale(1) } }
            `}</style>
        </div>
    );
}
