import { betterAuth } from "better-auth";
import { username, admin } from "better-auth/plugins";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { database } from "./mongoose";

export const auth = betterAuth({
  database: mongodbAdapter(database),
  emailAndPassword: { enabled: true },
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
      const session = await auth.api.getSession({ headers: request.headers });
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
