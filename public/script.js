function moveToSignup() {
    // Display the signup container
    document.getElementById("signup-container").style.display = "block";
    // Hide the signin container
    document.getElementById("signin-container").style.display = "none";
    // Hide the todos container
    document.getElementById("todos-container").style.display = "none";
}

function moveToSignin() {
    // Display the signup container
    document.getElementById("signup-container").style.display = "none";
    // Hide the signin container
    document.getElementById("signin-container").style.display = "block";
    // Hide the todos container
    document.getElementById("todos-container").style.display = "none";
}

function showTodoApp() {
    // Display the signup container
    document.getElementById("signup-container").style.display = "none";
    // Hide the signin container
    document.getElementById("signin-container").style.display = "none";
    // Hide the todos container
    document.getElementById("todos-container").style.display = "block";

    getTodos()
}

async function signup() {

    const username = document.getElementById("signup-username").value;
    const password = document.getElementById("signup-password").value;

    try {
        const response = await axios.post("http://localhost:3000/signup", {
            username,
            password
        })

        alert(response.data.message);

        if (response.data.message === "You are signed up successfully!") {
            moveToSignin()
        }
    } catch (error) {
        // Log error if signup fails
        console.error("Error while signing up:", error);
    }

    document.getElementById("signup-username").value = "";
    document.getElementById("signup-password").value = "";

}

async function signin() {

    const username = document.getElementById("signin-username").value;
    const password = document.getElementById("signin-password").value;

    try {
        const response = await axios.post("http://localhost:3000/signin", {
            username,
            password
        })

        alert(response.data.message);

        if (response.data.token) {
            localStorage.setItem("token", response.data.token);
            showTodoApp();
        } else {
            alert(response.data.message);
        }
    } catch (error) {
        // Log error if signup fails
        console.error("Error while signing in:", error);
    }

    document.getElementById("signin-username").value = "";
    document.getElementById("signin-password").value = "";

}

async function logout() {
    localStorage.removeItem("token");
    alert("You are logged out successfully");

    moveToSignin();
}

async function getTodos() {

    document.getElementById("input").value = "";

    try {
        const response = await axios.get("http://localhost:3000/todos", {
            headers: { token: localStorage.getItem("token") }
        })

        const todosList = document.getElementById("todos-list");
        todosList.innerHTML = "";

        if (response.data.length) {
            response.data.forEach((todo) => {
                const todoElement = createTodoElement(todo);
                todosList.appendChild(todoElement);
            });
        }
    } catch (error) {
        console.error("Error while getting To-Do list:", error);
    }

}

async function addTodo() {

    const inputElement = document.getElementById("input");
    const title = inputElement.value;

    if (title.trim() === "") {
        alert("Please write something to add to the To-Do list.");
        return;
    }

    try {
        const response = await axios.post("http://localhost:3000/todos",
            { title },
            {
                headers: { token: localStorage.getItem("token") }
            })

        inputElement.value = "";
        getTodos();
    } catch (error) {
        console.error("Error while adding a new To-Do item:", error);
    }
}

async function updateTodo(id, newTitle) {
 
    try {
        await axios.put(
            `http://localhost:3000/todos/${id}`,
            { title: newTitle },
            {
                headers: { token: localStorage.getItem("token")},
            }
        );

        getTodos();
    } catch (error) {
        console.error("Error while updating a To-Do item:", error);
    }
}

async function deleteTodo(id) {

    try {
        await axios.delete(`http://localhost:3000/todos/${id}`, {
            headers: { token: localStorage.getItem("token") },
        });

        getTodos();
    } catch (error) {
        console.error("Error while deleting a To-Do item:", error);
    }
}

function createTodoElement(todo) {
    const todoDiv = document.createElement("div");
    todoDiv.className = "todo-item";

    const inputElement = createInputElement(todo.title);
    inputElement.readOnly = true;

    const updateBtn = createUpdateButton(inputElement, todo.id);
    const deleteBtn = createDeleteButton(todo.id);

    todoDiv.appendChild(inputElement);
    todoDiv.appendChild(updateBtn);
    todoDiv.appendChild(deleteBtn);

    return todoDiv;

}

function createInputElement(value) {
    const inputElement = document.createElement("input");
    inputElement.type = "text";
    inputElement.value = value;
    inputElement.readOnly = true;

    return inputElement;
}

function createUpdateButton(inputElement, id) {
    const updateBtn = document.createElement("button");
    updateBtn.textContent = "Edit";

    updateBtn.onclick = function () {
        if (inputElement.readOnly) {
            inputElement.readOnly = false;
            updateBtn.textContent = "Save";
            inputElement.focus();
            inputElement.style.outline = "1px solid #007BFF";
        } else {
            inputElement.readOnly = true;
            updateBtn.textContent = "Edit";
            inputElement.style.outline = "none";
            updateTodo(id, inputElement.value);
        }
    };

    return updateBtn;
}

function createDeleteButton(id) {
    // Create a delete button
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";

    // Handle button click
    deleteBtn.onclick = function () {
        // Delete the To-Do
        deleteTodo(id);
    };

    return deleteBtn;
}
