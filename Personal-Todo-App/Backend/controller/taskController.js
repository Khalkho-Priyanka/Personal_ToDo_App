import mongoose from "mongoose"
import Task from "../model/task_model.js";

const pickFields= (body) => {
    const out = {}
    if(body.title!==undefined) out.title = body.title;
    if(body.description !== undefined) out.description= body.description;
    if(body.priority !== undefined) out.priority=body.priority;
    if(body.dueDate !== undefined) out.dueDate = body.dueDate ? new Date(body.dueDate):null;
    return out; 
};

//to check whether the id is valid mongodb object id
const isBadId= (id) => !mongoose.isValidObjectId(id);

//
export const getTask = async(req, res) => {
    try{
        const{status, priority, search, sort}=req.query;
        const now= new Date();
        const filter= {user: req.user._id};

        if(status === "completed") filter.completed = true;
        else if(status === "pending") filter.completed = false;
        else if(status === "overdue") {
            filter.completed = false;
            filter.dueDate={$lt: now};
        } 
        else if (status === "upcoming"){
            filter.completed = false;
            filter.dueDate = {$gte: now};
        }

        if(["Low","Medium","High"].includes(priority)) filter.priority= priority;
        if(search){
            const escaped= String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const rx= new RegExp(escaped, "i");
            filter.$or= [{title: rx}, {description: rx}];
        }

        const sortMap={
            due: {dueDate: 1, createdAt: -1},
            newest:{ createdAt: -1},
            oldest:{cretaedAt: 1}
        };

        const task= (await Task.find(filter)).toSorted(sortMap[sort] || sortMap.newest);
        res.json({task});
    } catch(error){
        res.status(500).json({message:"Could not fetch tasks"})
    }
}

//
export const getSummary = async(req, res) => {
    try{
        const now= new Date();
        const base= {user: req.user._id};
        const [pending, completed, overdue, upcoming] = await Promise.all([
            Task.countDocuments({...base, completed: false}),
            Task.countDocuments({...base, completed: true}),
            Task.countDocuments({...base, completed: false, dueDate: {$lt: now}}),
            Task.countDocuments({...base, completed: false, dueDate: {$gte: now}})
        ]);
        res.json({pending, completed, overdue, upcoming});
    } catch(error) {
        res.status(500).json({message: "Could not load summary"})
    }
}

//create a new task
export const createTask = async(req, res) => {
    try{
        const data = pickFields(req.body);
        if (!data.title || !String(data.title).trim())
            return res.status(400).json({ message: "Title is required" });

        const task = await Task.create({ ...data, user: req.user._id });
        res.status(201).json({ task });
    } catch(error) {
        if (error.name === "ValidationError")
            return res.status(400).json({ message: error.message });
        res.status(500).json({ message: "Could not create task" })
    }
}

//fetach task by task id
export const getTaskById= async(req,res) => {
    try{
        if(isBadId(req.params.id))
            return res.status(404).json({message: "Task not found"});
        const task = await Task.findOne({_id: req.params.id, user: req.user._id});
        if(!task) return res.status(404).json({message: "Task not found"});
        res.json({task});
    } catch(error){
        res.status(500).json({message: "Could not fetch task"})
    }
}

//update task
export const updateTask= async(req, res) => {
    try{
        if(isBadId(req.params.id))
            return res.status(404).json({message: "Task not foound"});
        const data = pickFields(req.body);
        if(data.title !== undefined && !String(data.title).trim())
            return res.status(400).json({message: "Title cannot be empty"});
        const task = await Task.findOneAndUpdate(
            {_id: req.params.id, user: req.user._id},
            data,{returnDocument: "after", runValidators: true});
        if(!task) 
            return res.status(404).json({message:"Task not found"});
        res.json({task});
    }    
    catch(error){
        if(error.name == "ValidatedError")
            return res.status(400).json({message: error.message});
        res.status(500).json({message: "Could not update task"})
    }
}


//
export const toggleTask = async(req, res) => {
    try{
        if (isBadId(req.params.id)) 
            return res.status(404).json({ message: "Task not found" });
        const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
        if (!task) 
            return res.status(404).json({ message: "Task not found" });

        task.completed = !task.completed;
        task.completedAt = task.completed ? new Date() : null;
        await task.save();
        res.json({ task });
    } catch(error) {
        res.status(500).json({ message: "Could not update task" })
    }
}

// delete task
export const deleteTask = async(req, res) => {
    try{
        if (isBadId(req.params.id)) 
            return res.status(404).json({ message: "Task not found" });
        const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
        if (!task) 
            return res.status(404).json({ message: "Task not found" });
        res.json({ message: "Task deleted" });
    } catch(error) {
        res.status(500).json({ message: "Could not delete task" })
    }
}

