import { Router } from "express";
import User from "../models/User.js";
import Task from "../models/Task.js";
import Workspace from "../models/Workspace.js";

const router = Router();

const requireAdmin = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.userId).select("role");
        if (!user || user.role !== "admin") {
            return res.status(403).json({ message: "Admin access required" });
        }
        next();
    } catch (error) {
        res.status(500).json({ message: "Unable to verify admin access", error: error.message });
    }
};

router.use(requireAdmin);

router.get("/users", async (req, res) => {
    try {
        const users = await User.find({})
            .select("_id name email role createdAt")
            .sort({ createdAt: -1 });

        res.json({ users });
    } catch (error) {
        res.status(500).json({ message: "Unable to load users", error: error.message });
    }
});

router.get("/overview", async (req, res) => {
    try {
        const [users, tasks, workspaces] = await Promise.all([
            User.countDocuments(),
            Task.countDocuments(),
            Workspace.countDocuments()
        ]);
        const [pendingTasks, progressTasks, completedTasks, adminUsers] = await Promise.all([
            Task.countDocuments({ status: "pending" }),
            Task.countDocuments({ status: "in progress" }),
            Task.countDocuments({ status: "completed" }),
            User.countDocuments({ role: "admin" })
        ]);

        res.json({
            users,
            tasks,
            workspaces,
            admins: adminUsers,
            taskStatuses: {
                pending: pendingTasks,
                inProgress: progressTasks,
                completed: completedTasks
            }
        });
    } catch (error) {
        res.status(500).json({ message: "Unable to load overview", error: error.message });
    }
});

router.patch("/users/:id/role", async (req, res) => {
    try {
        const { role } = req.body;
        if (!["user", "admin"].includes(role)) {
            return res.status(400).json({ message: "Role must be user or admin" });
        }
        if (String(req.user.userId) === String(req.params.id) && role !== "admin") {
            return res.status(400).json({ message: "You cannot remove your own admin role" });
        }

        const user = await User.findByIdAndUpdate(
            req.params.id,
            { role },
            { new: true, runValidators: true }
        ).select("_id name email role createdAt");

        if (!user) return res.status(404).json({ message: "User not found" });
        res.json({ message: "User role updated", user });
    } catch (error) {
        res.status(500).json({ message: "Unable to update user", error: error.message });
    }
});

router.delete("/users/:id", async (req, res) => {
    try {
        if (String(req.user.userId) === String(req.params.id)) {
            return res.status(400).json({ message: "You cannot delete your own account" });
        }

        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ message: "User not found" });

        await Promise.all([
            Task.deleteMany({ userId: user._id }),
            Workspace.updateMany({}, { $pull: { members: user._id } }),
            Workspace.deleteMany({ ownerId: user._id }),
            user.deleteOne()
        ]);

        res.json({ message: "User deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Unable to delete user", error: error.message });
    }
});

export default router;
