import { prisma } from "../lib/prisma.js";
import mailSender from "../utils/mailSender.js";
import bcrypt from "bcrypt";
import crypto from "crypto";

const admindb = prisma;

export const resetPasswordToken = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email)
      return res.status(400).json({ success: false, message: "Email is required" });

    const user = await admindb.users.findUnique({ where: { email: String(email) } });
    // Don't reveal if user exists (prevents user enumeration)
    if (!user)
      return res
        .status(200)
        .json({ success: true, message: "If this email exists in our system, you will receive a password reset link shortly." });

    // Generate and hash token
    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex");

    // Token expiry (15 minutes)
    const tokenExpiry = new Date(Date.now() + 15 * 60 * 1000);

    await admindb.users.update({
      where: { email },
      data: {
        token: hashedToken,
        resetTokenExpiry: tokenExpiry,
      },
    });

    const resetUrl = `${process.env.FRONTEND_URL}/update-password/${resetToken}`;

    const emailBody = `
      <h2>Password Reset Requested</h2>
      <p>Hello ${user.name || ""},</p>
      <p>Click the link below to reset your password. This link will expire in 15 minutes.</p>
      <a href="${resetUrl}" target="_blank">${resetUrl}</a>
      <p>If you didn’t request this, you can safely ignore this email.</p>
    `;

    await mailSender(email, "Password Reset Request", emailBody);

    return res.status(200).json({
      success: true,
      message: "If this email exists in our system, you will receive a password reset link shortly.",
    });
  } catch (error) {
    console.error("Reset Password Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal Server Error" });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { password, confirmPassword, token } = req.body;

    if (!password || !confirmPassword || !token)
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });

    // Validate password strength (minimum 8 chars, 1 letter, 1 number, 1 special char)
    const passwordRegex = /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[@$!%*?&])[a-zA-Z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(password))
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters with letters, numbers, and special characters",
      });

    if (password !== confirmPassword)
      return res.status(400).json({
        success: false,
        message: "Password fields do not match",
      });

    // Verify token hash matches the one stored in database
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const user = await admindb.users.findFirst({ where: { token: hashedToken } });
    if (!user)
      return res.status(400).json({
        success: false,
        message: "Invalid or expired token",
      });

      // check token expiry
    if (user.resetTokenExpiry && user.resetTokenExpiry < new Date())
      return res.status(400).json({
        success: false,
        message: "Reset link expired, please request a new one",
      });

    const hashedPassword = await bcrypt.hash(password, 10);

    await admindb.users.update({
      where: { email: user.email },
      data: {
        password: hashedPassword,
        token: null,
        resetTokenExpiry: null,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. You can now log in.",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error. Please try again later.",
    });
  }
};