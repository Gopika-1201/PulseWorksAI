import express from "express";
import mongoose from "mongoose";
import taskRouter from "../routes/tasks.js";
import requireAuth from "../../middleware/auth.js";
import {describe} from '@jest/globals';
//import MongoMemoryServer from "mongodb-memory-server";
import request from "supertest";
import jwt from "jsonwebtoken";

const app = express();
app.use(express.json());
app.use("/api/tasks", requireAuth, taskRouter);

//const mongodb=MongoMemoryServer.create();

//const dburi = (await mongodb).getUri();

mongoose.connect("mongodb://localhost:27017/pulseworksAI");

describe("Test task based API calls/paths", () => {
  test("Need to create a new task without error", async () => {
    const response = await request(app)
      .post("/api/tasks/")
      .set("Authorization", `Bearer ${token}`)
      .send({
        "title": "Task 1 from the test API",
        "owner": owner
      });

    expect(response.body.title).toBe("Task 1 from the test API");
    expect(response.body.userId).toBe(owner);
  });


  
});

   
