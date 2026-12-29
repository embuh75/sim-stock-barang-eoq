import { Elysia, t } from "elysia";
import { signIn, updateUser, signOut } from "./service";
import { auth, authGuard } from "../../config/betterauth";
import { response, ErrorCode } from "../../utils/response";
import { signInModel, meModel, updateUserModel, signOutModel } from "./model";

export const authRoute = new Elysia({ prefix: "/auth" }).mount(auth.handler).macro(authGuard);

authRoute.post("/signin", ({ body }) => signIn(body), {
  body: signInModel.body,
  detail: signInModel.detail,
});

authRoute.patch("/updateuser", async ({ body, headers, user }) => {
  const result = await updateUser(body, headers, user);

  if(!result) return response.error(ErrorCode.INTERNAL_SERVER_ERROR, "Gagal memperbarui data user");

  return response.success({ id: user.id }, "Data user berhasil diperbarui", 200);
  },
  {
    auth: true,
    headers: updateUserModel.headers,
    body: updateUserModel.body,
    detail: updateUserModel.detail,
  },
);

authRoute.get("/me", ({ user }) => response.success(user, "user berhasil didapatkan!.", 200), {
  auth: true,
  headers: meModel.headers,
  detail: meModel.detail,
});

authRoute.post("/signout", async ({ headers }) => {
  const result = await signOut(headers);

  if(!result) return response.error(ErrorCode.NOT_FOUND, "token tidak ditemukan silahkan login.");

  return response.success(null, "user berhasil logout.", 200);
}, 
{
  headers: signOutModel.headers,
  detail: signOutModel.detail,
});
