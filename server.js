const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();
app.use(express.json());
app.use(express.static("public")); // serves the HTML/CSS/JS files

// ---------- DATABASE CONNECTION ----------
const client = new MongoClient("mongodb://localhost:27017");
let items;

client.connect()
  .then(() => {
    items = client.db("lost_found_db").collection("items");
    console.log("Connected to MongoDB");
    app.listen(3000, () => console.log("Open http://localhost:3000"));
  })
  .catch(() => console.log("Could not connect to MongoDB. Is it running?"));

// ---------- VALIDATION (server side) ----------
function validate(d) {
  if (!d.item_name || d.item_name.trim().length < 2) return "Item name is required (min 2 characters)";
  if (!d.category) return "Select a category";
  if (!d.status) return "Select a status";
  if (!d.location || d.location.trim().length < 2) return "Location is required";
  if (!d.date || isNaN(new Date(d.date))) return "Enter a valid date";
  if (new Date(d.date) > new Date()) return "Date cannot be in the future";
  if (!/^[A-Za-z .]{2,50}$/.test(d.reporter_name || "")) return "Reporter name must contain only letters";
  if (!/^[6-9][0-9]{9}$/.test(d.contact || "")) return "Contact must be a valid 10-digit mobile number";
  return null;
}

function clean(d) {
  return {
    item_name: d.item_name.trim(), category: d.category, status: d.status,
    location: d.location.trim(), date: d.date, reporter_name: d.reporter_name.trim(),
    contact: d.contact, description: (d.description || "").trim()
  };
}

// ---------- CRUD ROUTES ----------
// READ (with optional search)
app.get("/api/items", async (req, res) => {
  const q = req.query.q;
  const filter = q ? { $or: [
    { item_name: { $regex: q, $options: "i" } },
    { location: { $regex: q, $options: "i" } },
    { category: { $regex: q, $options: "i" } }
  ] } : {};
  res.json(await items.find(filter).sort({ date: -1 }).toArray());
});

// CREATE
app.post("/api/items", async (req, res) => {
  const err = validate(req.body);
  if (err) return res.status(400).json({ error: err });
  await items.insertOne(clean(req.body));
  res.json({ message: "Item added" });
});

// UPDATE
app.put("/api/items/:id", async (req, res) => {
  const err = validate(req.body);
  if (err) return res.status(400).json({ error: err });
  await items.updateOne({ _id: new ObjectId(req.params.id) }, { $set: clean(req.body) });
  res.json({ message: "Item updated" });
});

// DELETE
app.delete("/api/items/:id", async (req, res) => {
  await items.deleteOne({ _id: new ObjectId(req.params.id) });
  res.json({ message: "Item deleted" });
});