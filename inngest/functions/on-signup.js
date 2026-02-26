import { inngest } from "../client.js";
import User from "../../models/user.js";
import { NonRetriableError } from "inngest";
import sendmail from "../../utils/mailer.js"

export const onUserSignup = inngest.createFunction(
  { id: "on-user-signup", retries: 2 },
  { event: "user/signup" },
  async ({ event, step }) => {
    try {
      const { email } = event.data;
      const user = await step.run("get-user-email", async () => {
        const userObject = await User.findOne({ email });
        if (!userObject) {
          throw new NonRetriableError("The user does not exist in the databse");
        }
        return userObject;
      });

      await step.run("send-welome-email", async () => {
        const subject = `Welcome to the app`
        const message = `Hi
        \n\n
        We are glad that you have signed up with us !!`;
        await sendMail(user.email, subject, message );
      });
      return {success: true}
    } catch (error) {
      console.log("There is an error in sending an email to the user", error.message  );

      return {success: false}
    }
  }
);

