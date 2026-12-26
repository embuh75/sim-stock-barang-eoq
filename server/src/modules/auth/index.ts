import { Elysia, t } from "elysia";
import { signInModel, meModel, updateUserModel, signOutModel } from "./model";
import { auth, authGuard } from "../../config/betterauth";
import { signIn, getMe, updateUser, signOut } from "./service";

export const authRoute = new Elysia({ prefix: "/auth" })
  .mount(auth.handler)
  .macro(authGuard);

authRoute.post("/signin", ({ body }) => signIn(body), {
  body: signInModel.body,
  detail: signInModel.detail,
});

authRoute.patch(
  "/updateuser",
  ({ body, headers, user }) => updateUser(body, headers, user),
  {
    auth: true,
    headers: updateUserModel.headers,
    body: updateUserModel.body,
    detail: updateUserModel.detail,
  },
);

authRoute.get("/me", ({ user }) => getMe(user), {
  auth: true,
  headers: meModel.headers,
  detail: meModel.detail,
});

authRoute.post("/signout", ({ headers }) => signOut(headers), {
  headers: signOutModel.headers,
  detail: signOutModel.detail,
});
