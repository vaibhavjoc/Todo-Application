import express from 'express';
const app = express();

import jwt from 'jsonwebtoken';
const JWT_SECRET = "randomEventAdventure"

import { fileURLToPath } from 'url';
import { dirname } from 'path';

import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const users = [];
const todos = [];

app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

app.post("/signup", (req, res) => {

    const { username, password } = req.body;

    if (!username || !password) {
        return res.json({
            message: "Username and password fields can't be empty."
        })
    }

    if (users.find((user) => user.username === username)) {
        return res.json({
            message: "You are already signed up!"
        });
    }

    users.push({
        username,
        password
    })

    res.json({ message: "You are signed up successfully!" })
})

app.post("/signin", (req, res) => {

    const username = req.body.username;
    const password = req.body.password;

    if (!username || !password) {
        return res.json({
            message: "Username and password fields can't be empty."
        })
    }

    const foundUser = users.find((user) => user.username === username && user.password === password)
    if (foundUser) {
        const token = jwt.sign({ username }, JWT_SECRET)

        res.json({
            token,
            message: "You are signed in successfully!"
        })
    } else {
        res.json({
            message: "Invalid username or password!"
        })
    }

})

function auth(req, res, next) {
    const token = req.headers.token;

    if (!token) {
        // Send an error message if the token is missing
        return res.json({ message: "Token is missing!" });
    }

    try {

        const decodedData = jwt.verify(token, JWT_SECRET);

        req.username = decodedData.username;

        next();
    } catch (error) {
        res.json({ message: "Invalid token!" });
    }

}

app.get("/todos", auth, (req, res) => {

    const currentUser = req.username;

    const userTodos = todos.filter((todo) => todo.username === currentUser)

    res.json(userTodos);
})


let nextTodoId = 0;

app.post("/todos", auth, (req, res) => {
    const { title } = req.body;

    const currentUser = req.username;

    if (!title) {
        return res.json({ message: "To-Do title cannot be empty." });
    }

    nextTodoId++;

    const newTodo = {
        id: "todo" + nextTodoId,
        username: currentUser,
        title,
    }

    todos.push(newTodo);

    res.json({ message: "To-Do created successfully!", todo: newTodo });
})

app.delete("/todos/:id", auth, (req, res) => {
    const { id } = req.params;

    const currentUser = req.username;

    const todoIndex = todos.findIndex((todo) => todo.id === id && todo.username === currentUser);

    if (todoIndex === -1) {
        return res.json({ message: "To-Do not found." });
    }

    todos.splice(todoIndex, 1);

    res.json({ message: "To-Do deleted successfully!" });
})

app.put("/todos/:id", auth, (req, res) => {
    const { id } = req.params;

    const currentUser = req.username;

    const { title } = req.body;

    const todo = todos.findIndex((todo) => todo.id === id && todo.username === currentUser);

    if (!todo) {
        return res.json({ message: "To-Do not found." });
    }

    if (!title) {
        return res.json({ message: "To-Do title cannot be empty." });
    }

    todo.title = title;

    res.json({ message: "To-Do updated successfully!", todo });
})

app.listen(3000);