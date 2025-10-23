// MongoDB initialization script
db.createUser({
    user: "notesuser",
    pwd: "notespassword",
    roles: [
        {
            role: "readWrite",
            db: "notes-app"
        }
    ]
});

// Create indexes for better performance
db.notes.createIndex({ "user": 1, "folder": 1 });
db.notes.createIndex({ "user": 1, "updatedAt": -1 });
db.folders.createIndex({ "user": 1, "parent": 1 });
db.users.createIndex({ "email": 1 }, { unique: true, sparse: true });
db.users.createIndex({ "socialId": 1 }, { sparse: true });

print("MongoDB initialization completed");