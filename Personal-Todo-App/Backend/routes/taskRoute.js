import express from "express"

import { getTask, getSummary, createTask, getTaskById, updateTask, toggleTask, deleteTask } from "../controller/taskController.js"
import { protect } from "../middleware/auth.js"

const taskRoute= express.Router();

//every task route needs a loggedin user
taskRoute.use(protect);


taskRoute.get("/summary", getSummary)
taskRoute.get("/", getTask)
taskRoute.post("/",createTask)
taskRoute.get("/:id", getTaskById)
taskRoute.put("/:id", updateTask)
taskRoute.patch("/:id/toggle", toggleTask)
taskRoute.delete("/:id", deleteTask)

export default taskRoute;