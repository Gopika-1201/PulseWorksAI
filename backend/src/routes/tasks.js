import {Router} from 'express';
import Task from '../models/Task.js';
import upload from '../middleware/upload.js';
import cloudinary from '../config/cloudinary.js';

const router = Router();

let tasks=[{
    id:1,
    title:"Study JS",
    description:"",
    status:"pending",
    owner:"John Doe"
},{
    id:2,
    title:"Create frontend modules",
    description:"",
    status:"pending",
    owner:"Vikram"
},{
    id:3,
    title:"Create backend modules",
    description:"",
    status:"pending",
    owner:"Ram"
}
]

router.get('/', (req, res) => {
    console.log("Fetching tasks for userId:", req.user.userId);
    Task.find({userId:req.user.userId}).then((result)=>{
        console.log("Tasks found:", result.length);
        res.json(result)
    }).catch((err)=>{
        res.status(400).json(err)
    })
});

router.get('/:id', (req, res) => {
    Task.findById(req.params.id).then((result)=>{
        res.json(result)
    }).catch((err)=>{
        res.status(400).json(err)
    })
});

router.delete('/:id', async (req, res) => {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user.userId });
    if (!task) {
        return res.status(404).json({ message: "Task not found" });
    }

    const workspaceId = task.workspaceId;

    await Task.findOneAndDelete({ _id: req.params.id, userId: req.user.userId });

    const io = req.app.get("io");
    if (io && workspaceId) {
        io.to(`workspace:${workspaceId}`).emit("task:deleted", {
            taskId: req.params.id,
            workspaceId: String(workspaceId)
        });
    }

    res.json({ message: "Task deleted successfully", task });
});

router.post('/', (req, res) => {
    const { title, description, status, owner } = req.body;

    Task.create({
        title: title,
        description: description,
        status: status || "pending",
        owner: owner,
        userId: req.user.userId
    })
    .then((result) => {
        res.json(result);
    })
    .catch((err) => {
        res.status(400).json(err);
    });
});

router.post('/wsTask', async (req, res) => {
    const { title, description, status, owner, workspaceId } = req.body;

    if (!title) {
        return res.status(400).json({ message: "Title is required" });
    }

    try {
        const task = await Task.create({
            title: title,
            description: description || "",
            status: status || "pending",
            owner: owner || "Unassigned",
            userId: req.user.userId,
            workspaceId: workspaceId || null
        });

        const io = req.app.get("io");
        if (io && workspaceId) {
            io.to(`workspace:${workspaceId}`).emit("task:created", {
                task,
                workspaceId: String(workspaceId)
            });
        }

        res.status(201).json({ message: "Task created successfully", task });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});


router.put('/:id', async (req, res) => {
    const { title, description, status, owner, workspaceId } = req.body;

    Task.findOneAndUpdate(
        { _id: req.params.id, userId: req.user.userId },
        { $set: { title, description, status, owner, workspaceId } },
        { new: true }
    )
    .then(async (result) => {
        if (!result) {
            return res.status(404).json({ message: "Task not found" });
        }

        const io = req.app.get("io");
        if (io && result.workspaceId) {
            io.to(`workspace:${result.workspaceId}`).emit("task:updated", {
                task: result,
                workspaceId: String(result.workspaceId)
            });
        }

        res.json({ message: "Task updated successfully", updatedTasks: result });
    })
    .catch((err) => res.status(400).json(err));
});



router.post('/:id/attachments', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: "No file uploaded" });

        const task = await Task.findOne({ _id: req.params.id, userId: req.user.userId });
        if (!task) return res.status(404).json({ message: "Task not found" });

        const result = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                { folder: "pulseworks/attachments", resource_type: "auto" },
                (error, result) => error ? reject(error) : resolve(result)
            );
            stream.end(req.file.buffer);
        });

        task.attachments.push({
            url: result.secure_url,
            publicId: result.public_id,
            originalName: req.file.originalname,
        });

        await task.save();
        res.status(201).json({ message: "Attachment uploaded", attachment: task.attachments.at(-1) });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.get('/:id/attachments', async (req, res) => {
    try {
        const task = await Task.findOne({ _id: req.params.id, userId: req.user.userId });
        if (!task) return res.status(404).json({ message: "Task not found" });
        res.json({ attachments: task.attachments });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.delete('/:id/attachments/:attachmentId', async (req, res) => {
    try {
        const task = await Task.findOne({ _id: req.params.id, userId: req.user.userId });
        if (!task) return res.status(404).json({ message: "Task not found" });

        const attachment = task.attachments.id(req.params.attachmentId);
        if (!attachment) return res.status(404).json({ message: "Attachment not found" });

        await cloudinary.uploader.destroy(attachment.publicId, { resource_type: "auto" });
        attachment.deleteOne();
        await task.save();

        res.json({ message: "Attachment deleted" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

export default router;