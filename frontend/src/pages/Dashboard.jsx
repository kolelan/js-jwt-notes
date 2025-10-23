import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import FolderTree from '../components/FolderTree';
import NoteEditor from '../components/NoteEditor';
import NotesList from '../components/NotesList';
import './Dashboard.css';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const [folders, setFolders] = useState([]);
    const [notes, setNotes] = useState([]);
    const [selectedFolder, setSelectedFolder] = useState(null);
    const [selectedNote, setSelectedNote] = useState(null);
    const [showCreateFolder, setShowCreateFolder] = useState(false);
    const [newFolderName, setNewFolderName] = useState('');


    useEffect(() => {
        loadFolders();
        loadNotes();
    }, []);

    const loadFolders = async () => {
        try {
            const response = await axios.get('/api/folders/tree');
            setFolders(response.data);
        } catch (error) {
            console.error('Error loading folders:', error);
        }
    };

    const loadNotes = async (folderId = null) => {
        try {
            const url = folderId
                ? `/api/notes/folder/${folderId}`
                : '/api/notes';
            const response = await axios.get(url);
            setNotes(response.data);
        } catch (error) {
            console.error('Error loading notes:', error);
        }
    };

    const handleCreateFolder = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/folders', {
                name: newFolderName,
                parentId: selectedFolder
            });
            setNewFolderName('');
            setShowCreateFolder(false);
            loadFolders();
        } catch (error) {
            console.error('Error creating folder:', error);
        }
    };

    const handleFolderSelect = (folderId) => {
        setSelectedFolder(folderId);
        setSelectedNote(null);
        loadNotes(folderId);
    };

    const handleNoteSelect = (note) => {
        setSelectedNote(note);
    };

    const handleNoteSave = async (noteData) => {
        try {
            if (selectedNote) {
                // Update existing note
                const response = await axios.put(`/api/notes/${selectedNote._id}`, noteData);
                setNotes(notes.map(note =>
                    note._id === selectedNote._id ? response.data : note
                ));
                setSelectedNote(response.data);
            } else {
                // Create new note
                const response = await axios.post('/api/notes', {
                    ...noteData,
                    folderId: selectedFolder
                });
                setNotes([response.data, ...notes]);
                setSelectedNote(response.data);
            }
        } catch (error) {
            console.error('Error saving note:', error);
        }
    };

    const handleNoteDelete = async (noteId) => {
        try {
            await axios.delete(`/api/notes/${noteId}`);
            setNotes(notes.filter(note => note._id !== noteId));
            if (selectedNote && selectedNote._id === noteId) {
                setSelectedNote(null);
            }
        } catch (error) {
            console.error('Error deleting note:', error);
        }
    };

    const handleFolderEdit = async (folderId, newName) => {
        try {
            await axios.put(`/api/folders/${folderId}`, { name: newName });
            loadFolders();
        } catch (error) {
            console.error('Error updating folder:', error);
            throw error;
        }
    };

    const handleFolderDelete = async (folderId) => {
        try {
            await axios.delete(`/api/folders/${folderId}`);
            loadFolders();
            if (selectedFolder === folderId) {
                setSelectedFolder(null);
                loadNotes();
            }
        } catch (error) {
            console.error('Error deleting folder:', error);
            alert(error.response?.data?.message || 'Error deleting folder');
        }
    };

    return (
        <div className="dashboard">
            <header className="dashboard-header">
                <div className="container">
                    <h1>My Notes</h1>
                    <div className="user-menu">
                        <span>Hello, {user?.name}</span>
                        <button onClick={logout} className="btn btn-danger">
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            <div className="dashboard-content container">
                <div className="sidebar">
                    <div className="sidebar-header">
                        <h3>Folders</h3>
                        <button
                            onClick={() => setShowCreateFolder(true)}
                            className="btn btn-primary"
                        >
                            New Folder
                        </button>
                    </div>

                    {showCreateFolder && (
                        <form onSubmit={handleCreateFolder} className="create-folder-form">
                            <input
                                type="text"
                                value={newFolderName}
                                onChange={(e) => setNewFolderName(e.target.value)}
                                placeholder="Folder name"
                                required
                            />
                            <div className="form-actions">
                                <button type="submit" className="btn btn-primary">Create</button>
                                <button
                                    type="button"
                                    onClick={() => setShowCreateFolder(false)}
                                    className="btn"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    )}

                    <FolderTree
                        folders={folders}
                        selectedFolder={selectedFolder}
                        onFolderSelect={handleFolderSelect}
                        onFolderEdit={handleFolderEdit}
                        onFolderDelete={handleFolderDelete}
                    />
                </div>

                <div className="main-content">
                    <div className="notes-list">
                        <NotesList
                            notes={notes}
                            selectedNote={selectedNote}
                            onNoteSelect={handleNoteSelect}
                            onNoteDelete={handleNoteDelete}
                        />
                    </div>

                    <div className="note-editor">
                        <NoteEditor
                            note={selectedNote}
                            folders={folders}
                            onSave={handleNoteSave}
                            onDelete={handleNoteDelete}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;