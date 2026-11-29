
const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend files
app.use(express.static(__dirname));

// Upload folder setup
const fs = require("fs");
const path = require("path");

// Create uploads folder if it does not exist
const uploadDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage configuration
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },

    filename: function (req, file, cb) {
        const uniqueName = Date.now() + path.extname(file.originalname);
        cb(null, uniqueName);
    }
});

// File upload configuration
const upload = multer({
    storage: storage
});

// Serve uploaded images
app.use("/uploads", express.static(uploadDir));

// Item Schema
const itemSchema = new mongoose.Schema({
    itemName: String,
    type: String,
    location: String,
    description: String,
    image: String
});

const Item = mongoose.model("Item", itemSchema);

// Homepage
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// Test API
app.get("/api/test", (req, res) => {
    res.json({
        message: "Backend connected successfully!"
    });
});

// Get all items
app.get("/api/items", async (req, res) => {
    try {
        const items = await Item.find();
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add item
app.post("/api/items", upload.single("image"), async (req, res) => {
    try {
        const newItem = await Item.create({
            itemName: req.body.itemName,
            type: req.body.type,
            location: req.body.location,
            description: req.body.description,
            image: req.file ? "/uploads/" + req.file.filename : ""
        });

        res.status(201).json({
            message: "Item added successfully!",
            item: newItem
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete item
app.delete("/api/items/:id", async (req, res) => {
    try {
        const deletedItem = await Item.findByIdAndDelete(req.params.id);

        if (!deletedItem) {
            return res.status(404).json({ message: "Item not found" });
        }

        res.json({ message: "Item deleted successfully!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Edit item
app.put("/api/items/:id", async (req, res) => {
    try {
        const updatedItem = await Item.findByIdAndUpdate(
            req.params.id,
            {
                itemName: req.body.itemName,
                type: req.body.type,
                location: req.body.location,
                description: req.body.description
            },
            { new: true }
        );

        if (!updatedItem) {
            return res.status(404).json({ message: "Item not found" });
        }

        res.json({
            message: "Item updated successfully!",
            item: updatedItem
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Connect MongoDB and start server
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully!");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch(error => {
        console.log("MongoDB connection error:", error);
        process.exit(1);
    });
