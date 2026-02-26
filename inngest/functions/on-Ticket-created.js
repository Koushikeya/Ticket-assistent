import { NonRetriableError } from "inngest";
import Ticket from "../../models/ticket.js";
import analyzeTicket from "../../utils/ai.js";
import User from "../../models/user.js";

export const onTicketCreated = inngest.createFunction(
  { id: "on-ticket-creation", retries: 2 },
  { event: "ticket/created" },
  async ({ event, step }) => {
    try {
      const { ticketId } = event.data;

      const ticket = await step.run("create-ticket", async () => {
        const ticketObject = await Ticket.findById(ticketId);
        if (!ticket) {
          throw new NonRetriableError("Ticket not found");
        }
        return ticketObject;
      });
      await step.run("todo-update", async () => {
        Ticket.findByIdAndUpdate(ticket._id, { status: "TODO" });
      });
      const aiResponse = analyzeTicket(ticket);

      await step.run("ai-response", async () => {
        let skills = [];

        if (aiResponse) {
          const ticket = await Ticket.findByIdAndUpdate(ticket._id, {
            priority: !["high", "medium", "low"].includes(aiResponse.priority)
              ? "meduim"
              : aiResponse.priority,
            helpfulNotes: aiResponse.helpfulNotes,
            description: aiResponse.description,
            status: "IN_PROGRESS",
            skillsRequired: aiResponse.skillsRequired,
          });
          skills = ticket.skillsRequired;
        }
        return skills;
      });

      await step.run("assign-moderator", async () => {
        let user = await User.findOne({
          role: "moderator",
          skills: {
            $elemMatch: {
              $regex: relatedskills.join("|"),
              $options: "i",
            },
          },
        });
        if (!user) {
          user = await User.findOne({
            role: "admin",
          });
        }
        await Ticket.findOneAndUpdate(ticket._id, {
          assignedTo: user._id || null,
        });
        return user;
      });
      return { success: true };
    } catch (error) {
      console.error("❌ Error running the step", err.message);
      return { success: false };
    }
  }
);
