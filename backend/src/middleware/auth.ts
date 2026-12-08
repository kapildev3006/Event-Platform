import { NextFunction, Request, Response } from "express";
import { connectDB } from "../config/db";
import { Organization } from "../models/Organization";
import { SessionPayload } from "../types";
import { COOKIE_NAME, verifySessionToken } from "../utils/auth";

export interface AuthenticatedRequest extends Request {
  session?: SessionPayload;
}

/**
 * Verifies the JWT session cookie and ensures the organization exists and is active.
 */
export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) {
      res.status(401).json({ error: "Authentication required." });
      return;
    }

    const session = await verifySessionToken(token);
    if (!session) {
      res.status(401).json({ error: "Invalid or expired session." });
      return;
    }

    await connectDB();
    const org = await Organization.findById(session.orgId).select("isActive");
    if (!org || !org.isActive) {
      res.status(401).json({ error: "Organization account is inactive or missing." });
      return;
    }

    req.session = session;
    next();
  } catch (error) {
    next(error);
  }
}
