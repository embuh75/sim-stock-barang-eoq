import { auth } from "../../config/betterauth";
import { updateFile } from "../../utils/file-handling";
import { AppError } from "../../utils/app-error";

export const signIn = async (body: any) => {
  const isEmail = "email" in body && body.email;

  return isEmail
    ? await auth.api.signInEmail({
        body: {
          email: body.email,
          password: body.password,
          rememberMe: body.rememberMe,
        },
        returnHeaders: true,
      })
    : await auth.api.signInUsername({
        body: {
          username: body.username,
          password: body.password,
          rememberMe: body.rememberMe,
        },
        returnHeaders: true,
      });
};

export const updateUser = async (body: any, headers: any, user: any) => {
  const { name, username, email, password, currentPassword, image, logoutAll } = body;

  try {
    if (email && email !== user.email) {
      await auth.api.changeEmail({ body: { newEmail: email }, headers });
    }

    if (password && currentPassword) {
      await auth.api.changePassword({
        body: {
          newPassword: password,
          currentPassword: currentPassword,
          revokeOtherSessions: logoutAll ?? false,
        },
        headers,
      });
    }

    if (image) {
      const avatar = await updateFile(image, "avatar", user.avatar);

      await auth.api.updateUser({
        body: { name, username, avatar },
        headers,
      });
    }

    await auth.api.updateUser({
      body: { name, username },
      headers,
    });

    return user;
  } 
  catch (err: any) {
    throw new AppError(err.code, "terjadi kesalahan saat memperbarui pengguna.");
  }
};

export const signOut = async (headers: any) => {
  const res = await auth.api.signOut({ headers });

  return res.success;
};
