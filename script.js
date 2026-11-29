
const itemForm = document.getElementById("itemForm");
const itemList = document.getElementById("itemList");
const searchInput = document.getElementById("searchInput");
const filterType = document.getElementById("filterType");

// Render backend URL
const API_URL = "/api/items";

let allItems = [];

// Display items
function displayItems() {
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedType = filterType.value;

    const filteredItems = allItems.filter(item => {
        const matchesSearch =
            (item.itemName || "").toLowerCase().includes(searchText) ||
            (item.location || "").toLowerCase().includes(searchText) ||
            (item.description || "").toLowerCase().includes(searchText);

        const matchesType =
            selectedType === "All" ||
            (item.type || "").trim().toLowerCase() ===
            selectedType.toLowerCase();

        return matchesSearch && matchesType;
    });

    itemList.innerHTML = "";

    if (filteredItems.length === 0) {
        itemList.textContent = "No items found.";
        return;
    }

    filteredItems.forEach(item => {
        const card = document.createElement("div");
        card.className = "item-card";

        // Display image
        if (item.image) {
            const image = document.createElement("img");
            image.src = item.image.startsWith("http")
                ? item.image
                : item.image;
            image.alt = item.itemName || "Item image";
            image.width = 150;
            card.appendChild(image);
        }

        // Item details
        const heading = document.createElement("h3");
        heading.textContent = item.itemName || "";

        const typeText = document.createElement("p");
        typeText.textContent = "Type: " + (item.type || "");

        const locationText = document.createElement("p");
        locationText.textContent = "Location: " + (item.location || "");

        const descText = document.createElement("p");
        descText.textContent = item.description || "";

        card.append(heading, typeText, locationText, descText);

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", async function() {
            if (!confirm("Are you sure you want to delete this item?")) {
                return;
            }

            try {
                const response = await fetch(`${API_URL}/${item._id}`, {
                    method: "DELETE"
                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || "Delete failed");
                }

                alert("Item deleted successfully!");
                loadItems();

            } catch (error) {
                alert("Error: " + error.message);
            }
        });

        // Edit button
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";

        editButton.addEventListener("click", async function() {
            const newName = prompt("Enter new item name:", item.itemName);

            if (newName === null || newName.trim() === "") return;

            const newLocation = prompt("Enter new location:", item.location);

            if (newLocation === null || newLocation.trim() === "") return;

            const newDescription = prompt(
                "Enter new description:",
                item.description
            );

            if (newDescription === null || newDescription.trim() === "") return;

            try {
                const response = await fetch(`${API_URL}/${item._id}`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        itemName: newName,
                        type: item.type,
                        location: newLocation,
                        description: newDescription
                    })
                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || "Update failed");
                }

                alert("Item updated successfully!");
                loadItems();

            } catch (error) {
                alert("Error: " + error.message);
            }
        });

        card.appendChild(editButton);
        card.appendChild(deleteButton);
        itemList.appendChild(card);
    });
}

// Load items from MongoDB
async function loadItems() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load items");
        }

        allItems = await response.json();

        console.log("Items loaded:", allItems);

        displayItems();

    } catch (error) {
        console.error("Loading error:", error);
        itemList.textContent = "Unable to load items. Please check backend.";
    }
}

// Search
searchInput.addEventListener("input", displayItems);

// Filter
filterType.addEventListener("change", displayItems);

// Submit new item
itemForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const itemName = document.getElementById("itemName").value;
    const type = document.getElementById("itemType").value;
    const location = document.getElementById("location").value;
    const description = document.getElementById("description").value;
    const imageFile = document.getElementById("itemImage").files[0];

    const formData = new FormData();

    formData.append("itemName", itemName);
    formData.append("type", type);
    formData.append("location", location);
    formData.append("description", description);

    if (imageFile) {
        formData.append("image", imageFile);
    }

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            body: formData
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to add item");
        }

        itemForm.reset();

        alert("Item reported successfully!");

        loadItems();

    } catch (error) {
        console.error("Submit error:", error);
        alert("Error: " + error.message);
    }
});

// Load items when website opens
loadItems();

