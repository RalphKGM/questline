import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { findNearbyOffices, getPlaceDetails } from "../services/placesService";
import { validate } from "../middleware/validate";
import { authMiddleware } from "../middleware/auth";

const router = Router();

router.use(authMiddleware);

const NearbySchema = z.object({
  query: z.object({
    q: z.string().min(2),
    lat: z.coerce.number().min(-90).max(90),
    lng: z.coerce.number().min(-180).max(180),
    radius: z.coerce.number().optional(),
  }),
});

router.get("/nearby", validate(NearbySchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { q, lat, lng, radius } = req.query as any;
    const places = await findNearbyOffices(q, Number(lat), Number(lng), radius ? Number(radius) : 10000);
    res.json({ success: true, data: places });
  } catch (err) {
    next(err);
  }
});

router.get("/place/:placeId", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const place = await getPlaceDetails(req.params.placeId);
    if (!place) {
      res.status(404).json({ success: false, error: "Place not found" });
      return;
    }
    res.json({ success: true, data: place });
  } catch (err) {
    next(err);
  }
});

export default router;
