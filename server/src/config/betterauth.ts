import { betterAuth } from "better-auth";
import { username, admin } from "better-auth/plugins";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { client } from "./mongoose";

const db = client.db(`${process.env.MONGODB_DB_NAME}`);

export const auth = betterAuth({
  database: mongodbAdapter(db),
  emailAndPassword: { enabled: true, disableSignUp: true },
  user: {
    additionalFields: {
      avatar: {
        type: "string",
        required: false,
      },
    },
    changeEmail: { enabled: true, updateEmailWithoutVerification: true },
  },
  plugins: [username({ displayUsername: false }), admin()],
});

export const authGuard = {
  auth: {
    async resolve({ request, status }: any) {
      const session = await auth.api.getSession({ headers: request.headers, query: { disableCookieCache: true } });
      if (!session)
        return status(401, {
          success: false,
          message: "Akses tidak diizinkan, silahkan login dahulu.",
        });
      return {
        user: session.user,
        session: session.session,
      };
    },
  },
};
