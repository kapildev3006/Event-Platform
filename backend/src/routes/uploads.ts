import { NextFunction, Request, Response, Router } from "express";
import { requireAuth } from "../middleware/auth";
import { toUploadUrl, uploadImage } from "../utils/upload";

const router = Router();

function handleSingleUpload(req: Request, res: Response, next: NextFunction) {
  uploadImage.single("file")(req, res, (err) => {
    if (err) {
      res.status(400).json({ error: err.message || "Invalid image file." });
      return;
    }
    next();
  });
}

router.post(
  "/",
  requireAuth,
  handleSingleUpload,
  (req: Request, res: Response) => {
    if (!req.file) {
      res.status(400).json({ error: "Please attach an image file to upload." });
      return;
    }

    res.status(201).json({ url: toUploadUrl(req.file.filename) });
  }
);

export default router;
