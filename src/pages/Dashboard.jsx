import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { userAPI, todoAPI, tokenUtils } from '../services/api';
import TodoForm from '../components/TodoForm';
import TodoList from '../components/TodoList';

const Dashboard = () => {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [todos, setTodos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [todosLoading, setTodosLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchUsers();
        fetchTodos();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await userAPI.getAllUsers();

            if (response.data.success) {
                setUsers(response.data.users);
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to fetch users. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const fetchTodos = async () => {
        try {
            setTodosLoading(true);
            const response = await todoAPI.getTodos();
            if (response.data.success) {
                setTodos(response.data.todos);
            }
        } catch (err) {
            console.error('Error fetching todos:', err);
        } finally {
            setTodosLoading(false);
        }
    };

    const handleAddTodo = async (todoData) => {
        try {
            const response = await todoAPI.createTodo(todoData);
            if (response.data.success) {
                setTodos([response.data.todo, ...todos]);
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to add todo');
        }
    };

    const handleUpdateTodo = async (id, todoData) => {
        try {
            const response = await todoAPI.updateTodo(id, todoData);
            if (response.data.success) {
                setTodos(todos.map(t => t._id === id ? response.data.todo : t));
            }
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update todo');
        }
    };

    const handleDeleteTodo = async (id) => {
        if (window.confirm('Delete this task?')) {
            try {
                const response = await todoAPI.deleteTodo(id);
                if (response.data.success) {
                    setTodos(todos.filter(t => t._id !== id));
                }
            } catch (err) {
                alert(err.response?.data?.message || 'Failed to delete todo');
            }
        }
    };

    const handleLogout = () => {
        if (window.confirm('Are you sure you want to logout?')) {
            tokenUtils.removeToken();
            navigate('/login');
        }
    };

    const formatDate = (dateString) => {
        const options = {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return new Date(dateString).toLocaleDateString('en-US', options);
    };

    const getAvatarColor = (index) => {
        const colors = [
            'from-blue-500 to-cyan-500',
            'from-purple-500 to-pink-500',
            'from-green-500 to-emerald-500',
            'from-orange-500 to-red-500',
            'from yellow-500 to-amber-500',
            'from-indigo-500 to-purple-500',
        ];
        return colors[index % colors.length];
    };

    return (
        <div className="min-h-screen p-4 md:p-8 bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
            <div className="max-w-7xl mx-auto relative z-10">
                {/* Header */}
                <div className="glass-card p-6 md:p-8 mb-6 animate-slide-up">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-gradient-to-br from-primary-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-3xl md:text-4xl font-bold text-gray-800 tracking-tight">Dashboard</h1>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="btn-secondary flex items-center justify-center gap-2 w-full md:w-auto group"
                        >
                            <svg className="w-5 h-5 group-hover:rotate-12 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                            </svg>
                            Logout
                        </button>
                    </div>
                </div>

                {/* Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Todo Section */}
                    <div className="glass-card p-6 md:p-8 animate-fade-in h-fit">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="p-2 bg-indigo-100 rounded-lg">
                                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                            </div>
                            <h2 className="text-2xl font-bold text-gray-800">My Tasks</h2>
                        </div>

                        <TodoForm onAdd={handleAddTodo} />

                        <div className="mt-6">
                            <TodoList
                                todos={todos}
                                onUpdate={handleUpdateTodo}
                                onDelete={handleDeleteTodo}
                                loading={todosLoading}
                            />
                        </div>
                    </div>

                    {/* Users Table Card */}
                    <div className="glass-card p-6 md:p-8 animate-fade-in h-fit">
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-primary-100 rounded-lg">
                                    <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                    </svg>
                                </div>
                                <h2 className="text-2xl font-bold text-gray-800">All Users</h2>
                            </div>
                            <div className="px-4 py-2 bg-primary-50 border border-primary-100 rounded-xl">
                                <span className="text-primary-700 font-bold">{users.length}</span>
                                <span className="text-gray-600 ml-2 text-sm">Total</span>
                            </div>
                        </div>

                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-16">
                                <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                                <p className="text-gray-500 mt-4">Loading users...</p>
                            </div>
                        ) : error ? (
                            <div className="bg-red-50 text-red-600 p-6 rounded-xl border border-red-100 text-center">
                                <p className="mb-4">{error}</p>
                                <button onClick={fetchUsers} className="btn-secondary text-sm">Try Again</button>
                            </div>
                        ) : users.length === 0 ? (
                            <div className="text-center py-12 bg-gray-50 rounded-2xl">
                                <p className="text-gray-500">No users found</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {users.map((user, index) => (
                                    <div key={user._id} className="flex items-center justify-between p-4 rounded-xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-100">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${getAvatarColor(index)} flex items-center justify-center text-white font-bold shadow-sm`}>
                                                {user.username.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <h4 className="font-semibold text-gray-800">{user.username}</h4>
                                                <p className="text-sm text-gray-500">{user.email}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
