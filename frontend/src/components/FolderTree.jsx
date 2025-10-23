import React, { useState } from 'react';
import { Folder, FolderOpen, ChevronRight, ChevronDown, Plus, Edit3, Trash2 } from 'lucide-react';
import './FolderTree.css';

const FolderTree = ({ folders, selectedFolder, onFolderSelect, onFolderEdit, onFolderDelete }) => {
    const [expandedFolders, setExpandedFolders] = useState(new Set());
    const [editingFolder, setEditingFolder] = useState(null);
    const [editName, setEditName] = useState('');

    const toggleExpand = (folderId) => {
        const newExpanded = new Set(expandedFolders);
        if (newExpanded.has(folderId)) {
            newExpanded.delete(folderId);
        } else {
            newExpanded.add(folderId);
        }
        setExpandedFolders(newExpanded);
    };

    const handleEditStart = (folder, e) => {
        e.stopPropagation();
        setEditingFolder(folder._id);
        setEditName(folder.name);
    };

    const handleEditSave = async (folder, e) => {
        e.stopPropagation();
        try {
            await onFolderEdit(folder._id, editName);
            setEditingFolder(null);
            setEditName('');
        } catch (error) {
            console.error('Error updating folder:', error);
        }
    };

    const handleEditCancel = (e) => {
        e.stopPropagation();
        setEditingFolder(null);
        setEditName('');
    };

    const handleDelete = (folder, e) => {
        e.stopPropagation();
        if (window.confirm(`Delete folder "${folder.name}" and all its contents?`)) {
            onFolderDelete(folder._id);
        }
    };

    const renderFolder = (folder, level = 0) => {
        const isExpanded = expandedFolders.has(folder._id);
        const isSelected = selectedFolder === folder._id;
        const isEditing = editingFolder === folder._id;
        const hasChildren = folder.children && folder.children.length > 0;

        return (
            <div key={folder._id} className="folder-tree-item">
                <div
                    className={`folder-item ${isSelected ? 'selected' : ''}`}
                    style={{ paddingLeft: `${level * 20 + 8}px` }}
                    onClick={() => onFolderSelect(folder._id)}
                >
                    <div className="folder-main">
                        {hasChildren ? (
                            <button
                                className="expand-btn"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    toggleExpand(folder._id);
                                }}
                            >
                                {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                            </button>
                        ) : (
                            <span className="expand-placeholder"></span>
                        )}

                        {isExpanded ? <FolderOpen size={18} /> : <Folder size={18} />}

                        {isEditing ? (
                            <input
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleEditSave(folder, e);
                                    if (e.key === 'Escape') handleEditCancel(e);
                                }}
                                onClick={(e) => e.stopPropagation()}
                                autoFocus
                                className="folder-edit-input"
                            />
                        ) : (
                            <span className="folder-name">{folder.name}</span>
                        )}
                    </div>

                    <div className="folder-actions">
                        {!isEditing && (
                            <>
                                <button
                                    className="icon-btn"
                                    onClick={(e) => handleEditStart(folder, e)}
                                    title="Rename folder"
                                >
                                    <Edit3 size={14} />
                                </button>
                                <button
                                    className="icon-btn danger"
                                    onClick={(e) => handleDelete(folder, e)}
                                    title="Delete folder"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </>
                        )}
                        {isEditing && (
                            <>
                                <button
                                    className="icon-btn success"
                                    onClick={(e) => handleEditSave(folder, e)}
                                    title="Save"
                                >
                                    ✓
                                </button>
                                <button
                                    className="icon-btn"
                                    onClick={handleEditCancel}
                                    title="Cancel"
                                >
                                    ✕
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {hasChildren && isExpanded && (
                    <div className="folder-children">
                        {folder.children.map(child => renderFolder(child, level + 1))}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="folder-tree">
            {folders.length === 0 ? (
                <div className="empty-state">
                    <Folder size={32} />
                    <p>No folders yet</p>
                    <small>Create your first folder to get started</small>
                </div>
            ) : (
                folders.map(folder => renderFolder(folder))
            )}
        </div>
    );
};

export default FolderTree;