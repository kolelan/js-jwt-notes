import React, { useState, useEffect } from 'react';
import { Save, Trash2, Star, Folder } from 'lucide-react';
import './NoteEditor.css';

const NoteEditor = ({ note, folders, onSave, onDelete }) => {
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [folderId, setFolderId] = useState('');
    const [tags, setTags] = useState('');
    const [isFavorite, setIsFavorite] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        if (note) {
            setTitle(note.title || '');
            setContent(note.content || '');
            setFolderId(note.folder?._id || '');
            setTags(note.tags?.join(', ') || '');
            setIsFavorite(note.isFavorite || false);
            setIsEditing(true);
        } else {
            setTitle('');
            setContent('');
            setFolderId('');
            setTags('');
            setIsFavorite(false);
            setIsEditing(false);
        }
    }, [note]);

    const handleSave = () => {
        if (!title.trim()) {
            alert('Please enter a title');
            return;
        }

        if (!folderId) {
            alert('Please select a folder');
            return;
        }

        const noteData = {
            title: title.trim(),
            content: content.trim(),
            folderId,
            tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag),
            isFavorite
        };

        onSave(noteData);
    };

    const handleDelete = () => {
        if (note && window.confirm('Are you sure you want to delete this note?')) {
            onDelete(note._id);
        }
    };

    const handleNewNote = () => {
        setTitle('');
        setContent('');
        setFolderId('');
        setTags('');
        setIsFavorite(false);
        setIsEditing(false);
    };

    return (
        <div className="note-editor">
            <div className="editor-header">
                <h2>{isEditing ? 'Edit Note' : 'New Note'}</h2>

                <div className="editor-actions">
                    <button
                        className={`favorite-btn ${isFavorite ? 'active' : ''}`}
                        onClick={() => setIsFavorite(!isFavorite)}
                        title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                    >
                        <Star size={18} fill={isFavorite ? 'currentColor' : 'none'} />
                    </button>

                    {isEditing && (
                        <button
                            className="btn btn-danger"
                            onClick={handleDelete}
                            title="Delete note"
                        >
                            <Trash2 size={16} />
                        </button>
                    )}

                    <button
                        className="btn btn-primary"
                        onClick={handleSave}
                        disabled={!title.trim() || !folderId}
                    >
                        <Save size={16} />
                        Save
                    </button>
                </div>
            </div>

            <div className="editor-form">
                <div className="form-group">
                    <input
                        type="text"
                        placeholder="Note title..."
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="title-input"
                    />
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label>
                            <Folder size={14} />
                            Folder
                        </label>
                        <select
                            value={folderId}
                            onChange={(e) => setFolderId(e.target.value)}
                            className="folder-select"
                        >
                            <option value="">Select a folder...</option>
                            {folders?.map(folder => (
                                <option key={folder._id} value={folder._id}>
                                    {folder.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Tags (comma separated)</label>
                        <input
                            type="text"
                            placeholder="work, ideas, personal..."
                            value={tags}
                            onChange={(e) => setTags(e.target.value)}
                        />
                    </div>
                </div>

                <div className="form-group">
          <textarea
              placeholder="Start writing your note here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="content-textarea"
              rows="15"
          />
                </div>

                <div className="editor-footer">
                    <div className="note-stats">
                        {content && (
                            <>
                                <span>{content.length} characters</span>
                                <span>{content.split(/\s+/).filter(word => word.length > 0).length} words</span>
                            </>
                        )}
                    </div>

                    <div className="footer-actions">
                        {isEditing && (
                            <button
                                className="btn"
                                onClick={handleNewNote}
                            >
                                New Note
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NoteEditor;