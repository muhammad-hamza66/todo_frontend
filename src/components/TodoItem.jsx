import React, { useState } from 'react';

const TodoItem = ({ todo, onUpdate, onDelete }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editedTitle, setEditedTitle] = useState(todo.title);
    const [editedDescription, setEditedDescription] = useState(todo.description || '');

    const handleToggleComplete = () => {
        onUpdate(todo._id, { ...todo, completed: !todo.completed });
    };

    const handleSave = () => {
        if (editedTitle.trim()) {
            onUpdate(todo._id, { title: editedTitle, description: editedDescription });
            setIsEditing(false);
        }
    };

    if (isEditing) {
        return (
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm mb-3">
                <input
                    type="text"
                    value={editedTitle}
                    onChange={(e) => setEditedTitle(e.target.value)}
                    className="w-full p-2 border border-gray-200 rounded-lg mb-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                    placeholder="Todo Title"
                />
                <textarea
                    value={editedDescription}
                    onChange={(e) => setEditedDescription(e.target.value)}
                    className="w-full p-2 border border-gray-200 rounded-lg mb-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                    placeholder="Description (optional)"
                />
                <div className="flex justify-end space-x-2">
                    <button
                        onClick={() => setIsEditing(false)}
                        className="px-3 py-1 text-gray-600 hover:text-gray-800"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-4 py-1 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                        Save
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className={`bg-white p-4 rounded-xl border border-gray-100 shadow-sm mb-3 transition-all ${todo.completed ? 'opacity-75' : ''}`}>
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 flex-1">
                    <input
                        type="checkbox"
                        checked={todo.completed}
                        onChange={handleToggleComplete}
                        className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500 cursor-pointer flex-shrink-0"
                    />
                    <div className="flex-1">
                        <h3 className={`font-semibold text-gray-800 ${todo.completed ? 'line-through text-gray-400' : ''}`}>
                            {todo.title}
                        </h3>
                        {todo.description && (
                            <p className={`text-sm text-gray-500 mt-1 ${todo.completed ? 'line-through' : ''}`}>
                                {todo.description}
                            </p>
                        )}
                        {todo.image && (
                            <img
                                src={todo.image}
                                alt="Task attachment"
                                className="mt-2 h-24 w-auto rounded-lg object-cover border border-gray-100 shadow-sm"
                            />
                        )}
                    </div>
                </div>
                <div className="flex items-center space-x-2 ml-4">
                    <button
                        onClick={() => setIsEditing(true)}
                        className="p-1 text-gray-400 hover:text-indigo-600 transition-colors"
                        title="Edit"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-5M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
                        </svg>
                    </button>
                    <button
                        onClick={() => onDelete(todo._id)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        title="Delete"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v2m3 3h.01" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TodoItem;
