// Run with:  mongosh db_setup.js

use("lost_found_db");

// CREATE collection
db.createCollection("items");

// CREATE (insert sample records)
db.items.insertMany([
  { item_name: "Black Wallet", category: "Accessories", status: "Lost",
    location: "Canteen", date: "2026-10-18", reporter_name: "Rohan Patil",
    contact: "9876543210", description: "Contains college ID card" },
  { item_name: "Casio Calculator", category: "Electronics", status: "Found",
    location: "Library", date: "2026-10-20", reporter_name: "Sneha Kulkarni",
    contact: "9123456780", description: "Scientific calculator" }
]);

// Other basic commands (for your report / viva):
// READ    : db.items.find()
// UPDATE  : db.items.updateOne({ item_name: "Black Wallet" }, { $set: { status: "Returned" } })
// DELETE  : db.items.deleteOne({ item_name: "Black Wallet" })

print("Done. Total records: " + db.items.countDocuments());