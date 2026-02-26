import mongoose from "mongoose";
import express from "express";
import cors from "cors";
import useRoutes from "./routes/user.js";
import ticketRoutes from "./routes/ticket.js";
import { inngest } from "./inngest/client.js";
import { serve } from "inngest/express";
import { onUserSignup } from "./inngest/functions/on-signup.js";
import { onTicketcreated } from "./inngest/functions/on-Ticket-created.js";

const PORT = process.env.PORT;
const MONGO_URI =
  process.env.MONGO_URI ||
  "mongodb+srv://mongouser:mongo123@cluster0.kq3mg.mongodb.net/ticket-asisstent?appName=Cluster0";

const app = express();
app.use(cors);
app.use(express.json());

app.use("api/auth", useRoutes);
app.use("api/tickets", ticketRoutes);
app.use(
  "api/inngest",
  serve({
    client: inngest,
    functions: [onUserSignup, onTicketcreated],
  })
);

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("Database connection established successfully");
    app.listen(PORT, () => console.log("Server is listening on port", PORT));
  })
  .catch((err) => console.log("MongoDb connection error", err));
