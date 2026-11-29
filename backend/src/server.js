import express from "express";
import tasksRouter from "./routes/tasks.js";
import cors from "cors";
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

app.listen(3000, () => {
    console.log("API is running at http://localhost:3000");
});
