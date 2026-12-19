import express from "express"
import mongoose from "mongoose"
import bodyParser from "body-parser"
import dotenv from "dotenv"
import cors from "cors"
import usrRoute from "./routes/usrRoute.js";
import taskRoute from "./routes/taskRoute.js";


dotenv.config();

const app= express();
app.use(cors({origin: process.env.CLIENT_ORIGIN || "http://localhost:5173"}));
app.use(bodyParser.json());


const PORT= process.env.PORT || 7000
const MONGOURL = process.env.MONGO_URL;

if(!MONGOURL || !process.env.JWT_SECRET){
    console.error("Missing MONGO_URL or JWT_SECRET. Check your .env file");
    process.exit(1);
}

app.get("/api/health", (req, res) => res.json({ status: "OK"}));
app.use("/api/auth", usrRoute);
app.use("/api/task", taskRoute);

mongoose
.connect(MONGOURL)
.then(()=>{
    console.log("DB connected successfully");
    app.listen(PORT, () => {
        console.log(`Server is running on port: ${PORT} `);
    });
})
.catch((error) => console.log(error));
