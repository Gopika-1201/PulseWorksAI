import express from "express";
import tasksRouter from "./routes/tasks.js";
import cors from "cors";
import mongoose from "mongoose";

const app = express();

app.use(express.json());
app.use(cors());
app.use((req, res, next) => {
    if(req.path.startsWith('/api')){
        console.log("Internal API:")
    }
    console.log("Request received:", req.method, req.path);
    next();
});

app.get("/api/health", (req, res) => {
    res.json({
        application: "PulseWorks AI",
        status: "running"
    });
});

app.get("/", (req, res) => {
    res.json({
        application: "Welcome"
    });
});



app.use("/api/tasks", tasksRouter);



mongoose.connect('mongodb://localhost:27017/PulseWorksAI')
.then(()=>{
    console.log("MongoDB connected");
    app.listen(3000, () => {
    console.log("API is running at http://localhost:3000");
});
}).catch((error)=>{
  console.error("Could not start the application:",error.message);
  process.exit(1);
})