import { Router } from "express";
import { dbConnect } from "../../db/connection.js";
import { SiteSettings, DEFAULT_HEADER_CODE, DEFAULT_BODY_CODE } from "../../models/SiteSettings.js";

const router = Router();

const toWhatsappLink = (num: string) => {
  const digits = num.replace(/\D/g, "");
  const normalized = digits.startsWith("880") ? digits : `880${digits.replace(/^0/, "")}`;
  return `https://wa.me/${normalized}`;
};

router.get("/settings", async (_req, res, next) => {
  try {
    await dbConnect();
    let settings = await SiteSettings.findOne().lean();
    if (!settings) settings = await SiteSettings.create({});

    const headerCode = settings.headerCode ?? settings.customHeadCode ?? DEFAULT_HEADER_CODE;
    const bodyCode = settings.bodyCode ?? settings.customBodyCode ?? DEFAULT_BODY_CODE;

    // resolve whatsapp numbers into full links
    const socialLinks = (settings.socialLinks ?? []).map((s: any) => ({
      ...s,
      resolvedLink:
        s.platform.toLowerCase() === "whatsapp"
          ? toWhatsappLink(s.value)
          : s.value,
    }));

    res.json({
      ok: true,
      data: {
        ...settings,
        headerCode,
        customHeadCode: headerCode,
        bodyCode,
        customBodyCode: bodyCode,
        socialLinks,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
