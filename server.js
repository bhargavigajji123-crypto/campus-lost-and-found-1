const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const cors = require("cors");
require("dotenv").config();

const app = express();
const path = require("path");

const storage = multer.diskStorage({
    destination: function(req, file, cb) {
        cb(null, path.join(__dirname, "uploads"));
    },
    filename: function(req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage
});
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// Item Schema
const itemSchema = new mongoose.Schema({
    itemName: String,
    type: String,
    location: String,
    description: String,
    image: String
});
const Item = mongoose.model("Item", itemSchema);

// Test API
app.get("/", (req, res) => {
    res.send("Campus Lost and Found Backend is Running!");
});

app.get("/api/test", (req, res) => {
    res.json({
        message: "Backend connected successfully!"
    });
});

// Get all items from MongoDB
app.get("/api/items", async (req, res) => {
    try {
        const items = await Item.find();
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Save item to MongoDB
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
        res.status(500).json({
            message: error.message
        });
    }
});
// Delete item from MongoDB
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

// Edit item in MongoDB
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
    });