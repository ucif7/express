import express from "express";
import { readFile, writeFile } from "node:fs/promises";

const app = express();
const PORT = 3000;
const FILE = new URL("./users.json", import.meta.url);

app.use(express.json());

async function readUsers() {
  return JSON.parse(await readFile(FILE, "utf8"));
}

async function saveUsers(users) {
  await writeFile(FILE, JSON.stringify(users, null, 2));
}

// 1
app.post("/user", async (req, res) => {
  const { name, age, email } = req.body;
  const users = await readUsers();

  for (const id in users) {
    if (users[id].email.toLowerCase() === String(email).toLowerCase()) {
      return res.status(409).json({ message: "Email already exists." });
    }
  }

  const ids = Object.keys(users).map(Number);
  const id = ids.length ? Math.max(...ids) + 1 : 1;
  users[id] = { id, name, age: Number(age), email };
  await saveUsers(users);

  res.status(201).json({ message: "User added successfully." });
});

// 2
app.patch("/user/:id", async (req, res) => {
  const users = await readUsers();
  const user = users[req.params.id];

  if (!user) return res.status(404).json({ message: "User ID not found." });

  for (const field of ["name", "age", "email"]) {
    if (req.body[field] !== undefined) {
      user[field] = field === "age" ? Number(req.body[field]) : req.body[field];
    }
  }

  await saveUsers(users);
  res.json({ message: "User updated successfully." });
});

// 3
app.delete("/user/:id", async (req, res) => {
  const users = await readUsers();
  const id = req.params.id;

  if (!users[id]) return res.status(404).json({ message: "User ID not found." });

  delete users[id];
  await saveUsers(users);
  res.json({ message: "User deleted successfully." });
});

// 4
app.get("/user/getByName", async (req, res) => {
  const users = await readUsers();
  const name = String(req.query.name || "").toLowerCase();

  for (const id in users) {
    if (users[id].name.toLowerCase() === name) return res.json(users[id]);
  }

  res.status(404).json({ message: "User name not found." });
});

// 5
app.get("/user", async (req, res) => {
  const users = await readUsers();
  const result = [];

  for (const id in users) result.push(users[id]);

  res.json(result);
});

// 6
app.get("/user/filter", async (req, res) => {
  const users = await readUsers();
  const minAge = Number(req.query.minAge);
  const result = [];

  for (const id in users) {
    if (Number(users[id].age) >= minAge) result.push(users[id]);
  }

  if (result.length === 0) return res.json({ message: "no user found" });

  res.json(result);
});

// 7
app.get("/user/:id", async (req, res) => {
  const users = await readUsers();
  const user = users[req.params.id];

  if (!user) return res.status(404).json({ message: "User not found." });

  res.json(user);
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});