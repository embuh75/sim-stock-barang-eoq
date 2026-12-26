import { auth } from "../../config/betterauth";
import { uploadsFile, deleteFile } from "../../utils/file-handling";
import response, { ErrorCode } from "../../utils/response";

export const signIn = async (body: any) => {
  const isEmail = "email" in body && body.email;

  const res = isEmail
    ? await auth.api.signInEmail({
        body: {
          email: body.email,
          password: body.password,
          rememberMe: body.rememberMe ? body.rememberMe : undefined,
        },
        asResponse: true,
      })
    : await auth.api.signInUsername({
        body: {
          username: body.username,
          password: body.password,
          rememberMe: body.rememberMe ? body.rememberMe : undefined,
        },
        asResponse: true,
      });

  return res;
};

export const updateUser = async (body: any, headers: any, user: any) => {
  const oldAvatar = user.avatar;
  let newFileName: string | undefined;

  try {
    if (body.email && body.email !== user.email) {
      await auth.api.changeEmail({ body: { newEmail: body.email }, headers });
    }

    if (body.password && body.currentPassword) {
      await auth.api.changePassword({
        body: {
          newPassword: body.password,
          currentPassword: body.currentPassword,
          revokeOtherSessions: body.logoutAll ?? false,
        },
        headers,
      });
    }

    if (body.image) {
      newFileName = (await uploadsFile("avatar", "avatar", body.image))
        .fileName;
    }

    await auth.api.updateUser({
      body: {
        name: body.name,
        username: body.username,
        avatar: newFileName,
      },
      headers,
    });
  } catch (err: any) {
    if (newFileName) await deleteFile("avatar", newFileName);

    return response.error(ErrorCode.INTERNAL_SERVER_ERROR, err.message || "Gagal memperbarui data user");
  }
  if (newFileName && oldAvatar) await deleteFile("avatar", oldAvatar);

  return response.success({ id: user.id }, "Data user berhasil diperbarui", 200);
};

export const getMe = async (user: any) => {
  return response.success(user, "user berhasil didapatkan!.", 200);
};

export const signOut = async (headers: any) => {
  try {
    await auth.api.signOut({ headers });
    return response.success(null, "Logout berhasil", 200);
  } 
  catch (err: any) {
    return response.error(ErrorCode.UNAUTHORIZED, "Gagal logout");
  }
};