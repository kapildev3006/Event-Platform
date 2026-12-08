import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import { NextFunction, Request, Response, Router } from "express";
import { connectDB } from "../config/db";
import { AuthenticatedRequest, requireAuth } from "../middleware/auth";
import { IOrganization, Organization } from "../models/Organization";
import {
  COOKIE_NAME,
  getAuthCookieOptions,
  signSessionToken,
} from "../utils/auth";
import { toUploadUrl, uploadImage } from "../utils/upload";
import { loginSchema, signupSchema } from "../utils/validation";

const router = Router();

function sanitizeOrganization(org: IOrganization) {
  return {
    _id: org._id.toString(),
    name: org.name,
    email: org.email,
    phone: org.phone,
    logo: org.logo,
    description: org.description,
    isActive: org.isActive,
    createdAt: org.createdAt.toISOString(),
  };
}

function removeUploadedFileIfPresent(file?: Express.Multer.File) {
  if (!file) return;
  const fullPath = path.join(process.cwd(), "uploads", file.filename);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
}

// Wrap multer single-file upload so file-type/size errors return clean 400 JSON.
function handleLogoUpload(req: Request, res: Response, next: NextFunction) {
  uploadImage.single("logo")(req, res, (err) => {
    if (err) {
      res.status(400).json({ error: err.message || "Invalid logo file." });
      return;
    }
    next();
  });
}

router.post(
  "/signup",
  handleLogoUpload,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = signupSchema.safeParse(req.body);
      if (!parsed.success) {
        removeUploadedFileIfPresent(req.file);
        const firstError =
          parsed.error.issues[0]?.message || "Invalid signup data.";
        res.status(400).json({
          error: firstError,
          fieldErrors: parsed.error.flatten().fieldErrors,
        });
        return;
      }

      await connectDB();

      const existing = await Organization.findOne({ email: parsed.data.email });
      if (existing) {
        removeUploadedFileIfPresent(req.file);
        res.status(409).json({
          error: "An organization with this email is already registered.",
        });
        return;
      }

      const passwordHash = await bcrypt.hash(parsed.data.password, 10);
      const logo = req.file ? toUploadUrl(req.file.filename) : "";

      const org = await Organization.create({
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        passwordHash,
        logo,
        description: parsed.data.description,
      });

      const token = await signSessionToken({
        orgId: org._id.toString(),
        email: org.email,
        name: org.name,
      });

      res.cookie(COOKIE_NAME, token, getAuthCookieOptions());
      res.status(201).json({ organization: sanitizeOrganization(org) });
    } catch (error) {
      removeUploadedFileIfPresent(req.file);
      next(error);
    }
  }
);

router.post("/login", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message || "Invalid login credentials.";
      res.status(400).json({
        error: firstError,
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    await connectDB();

    const org = await Organization.findOne({ email: parsed.data.email });
    if (!org) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }

    const passwordMatches = await bcrypt.compare(
      parsed.data.password,
      org.passwordHash
    );
    if (!passwordMatches) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }

    if (!org.isActive) {
      res
        .status(403)
        .json({ error: "This organization account has been deactivated." });
      return;
    }

    const token = await signSessionToken({
      orgId: org._id.toString(),
      email: org.email,
      name: org.name,
    });

    res.cookie(COOKIE_NAME, token, getAuthCookieOptions());
    res.json({ organization: sanitizeOrganization(org) });
  } catch (error) {
    next(error);
  }
});

router.post("/logout", (_req: Request, res: Response) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  res.json({ ok: true });
});

router.get(
  "/me",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      await connectDB();
      const org = await Organization.findById(req.session!.orgId).select(
        "-passwordHash"
      );
      if (!org) {
        res.status(404).json({ error: "Organization not found." });
        return;
      }
      res.json({ organization: sanitizeOrganization(org) });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
