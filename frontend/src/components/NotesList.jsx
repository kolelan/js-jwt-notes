import React, { useState, useMemo } from 'react';
import { Search, Filter, Star, MoreVertical, Calendar, Folder } from 'lucide-react';
import './NotesList.css';

const NotesList = ({ notes, selectedNote, onNoteSelect, onNoteDelete }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterFavorite, setFilterFavorite] = useState(false);
    const [sortBy, setSortBy] = useState('updatedAt');
    const [sortOrder, setSortOrder] = useState('desc');

    const filteredAndSortedNotes = useMemo(() => {
        let filtered = notes.filter(note => {
            const matchesSearch = note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                note.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                note.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));

            const matchesFavorite = !filterFavorite || note.isFavorite;

            return matchesSearch && matchesFavorite;
        });

        // Sorting
        filtered.sort((a, b) => {
            let aValue, bValue;

            switch (sortBy) {
                case 'title':
                    aValue = a.title.toLowerCase();
                    bValue = b.title.toLowerCase();
                    break;
                case 'createdAt':
                    aValue = new Date(a.createdAt);
                    bValue = new Date(b.createdAt);
                    break;
                case 'updatedAt':
                default:
                    aValue = new Date(a.updatedAt);
                    bValue = new Date(b.updatedAt);
                    break;
            }

            if (sortOrder === 'asc') {
                return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
            } else {
                return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
            }
        });

        return filtered;
    }, [notes, searchTerm, filterFavorite, sortBy, sortOrder]);

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
            return 'Yesterday';
        } else if (diffDays < 7) {
            return `${diffDays} days ago`;
        } else {
            return date.toLocaleDateString();
        }
    };

    const truncateContent = (content, maxLength = 100) => {
        if (content.length <= maxLength) return content;
        return content.substring(0, maxLength) + '...';
    };

    const handleSortChange = (newSortBy) => {
        if (sortBy === newSortBy) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(newSortBy);
            setSortOrder('desc');
        }
    };

    return (
        <div className="notes-list">
            <div className="notes-header">
                <h3>Notes ({filteredAndSortedNotes.length})</h3>

                <div className="notes-controls">
                    <div className="search-box">
                        <Search size={16} />
                        <input
                            type="text"
                            placeholder="Search notes..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="filter-controls">
                        <button
                            className={`filter-btn ${filterFavorite ? 'active' : ''}`}
                            onClick={() => setFilterFavorite(!filterFavorite)}
                            title="Show favorites only"
                        >
                            <Star size={16} fill={filterFavorite ? 'currentColor' : 'none'} />
                        </button>

                        <div className="sort-dropdown">
                            <Filter size={16} />
                            <select
                                value={`${sortBy}-${sortOrder}`}
                                onChange={(e) => {
                                    const [sort, order] = e.target.value.split('-');
                                    setSortBy(sort);
                                    setSortOrder(order);
                                }}
                            >
                                <option value="updatedAt-desc">Last Modified</option>
                                <option value="createdAt-desc">Date Created</option>
                                <option value="title-asc">Title A-Z</option>
                                <option value="title-desc">Title Z-A</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            <div className="notes-container">
                {filteredAndSortedNotes.length === 0 ? (
                    <div className="empty-notes">
                        {searchTerm || filterFavorite ? (
                            <>
                                <Search size={48} />
                                <p>No notes found</p>
                                <small>Try adjusting your search or filters</small>
                            </>
                        ) : (
                            <>
                                <Folder size={48} />
                                <p>No notes yet</p>
                                <small>Create your first note to get started</small>
                            </>
                        )}
                    </div>
                ) : (
                    filteredAndSortedNotes.map(note => (
                        <div
                            key={note._id}
                            className={`note-card ${selectedNote?._id === note._id ? 'selected' : ''}`}
                            onClick={() => onNoteSelect(note)}
                        >
                            <div className="note-header">
                                <h4 className="note-title">{note.title}</h4>

                                <div className="note-actions">
                                    {note.isFavorite && (
                                        <Star size={14} fill="currentColor" className="favorite-indicator" />
                                    )}
                                </div>
                            </div>

                            {note.content && (
                                <p className="note-preview">
                                    {truncateContent(note.content)}
                                </p>
                            )}

                            <div className="note-footer">
                                <div className="note-meta">
                                    <div className="meta-item">
                                        <Calendar size={12} />
                                        <span>{formatDate(note.updatedAt)}</span>
                                    </div>

                                    {note.folder && (
                                        <div className="meta-item">
                                            <Folder size={12} />
                                            <span>{note.folder.name}</span>
                                        </div>
                                    )}
                                </div>

                                {note.tags && note.tags.length > 0 && (
                                    <div className="note-tags">
                                        {note.tags.slice(0, 2).map(tag => (
                                            <span key={tag} className="tag">{tag}</span>
                                        ))}
                                        {note.tags.length > 2 && (
                                            <span className="tag-more">+{note.tags.length - 2}</span>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default NotesList;