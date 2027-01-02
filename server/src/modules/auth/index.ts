import { Elysia } from "elysia";
import { response } from "../../utils/response";
import { signIn, updateUser, signOut } from "./service";
import { auth, authGuard } from "../../config/betterauth";
import { signInModel, meModel, updateUserModel, signOutModel } from "./model";

export const authRoute = new Elysia({ prefix: "/auth" }).mount(auth.handler).macro(authGuard);

authRoute.post("/signin", async ({ body }) => {
    const { headers, response: data } = await signIn(body);

    const result = response.success(data?.user, "Berhasil login.", 200);

    // teruskan cookie session ke client
    for (const cookie of headers.getSetCookie()) {
      result.headers.append("set-cookie", cookie);
    }

    return result;
  },
  { body: signInModel.body, detail: signInModel.detail },
);

authRoute.patch("/updateuser", async ({ body, headers, user }) => {
    const result = await updateUser(body, headers, user);

    return response.success(result, "Berhasil memperbarui data pengguna.", 200);
  },
  {
    auth: true,
    headers: updateUserModel.headers,
    body: updateUserModel.body,
    detail: updateUserModel.detail,
  },
);

authRoute.get("/me", ({ user }) => response.success(user, "user berhasil didapatkan!.", 200),
  {
    auth: true,
    headers: meModel.headers,
    detail: meModel.detail,
  },
);

authRoute.post("/signout", async ({ headers }) => {
    await signOut(headers);

    return response.success(null, "user berhasil logout.", 200);
  },
  {
    headers: signOutModel.headers,
    detail: signOutModel.detail,
  },
);
