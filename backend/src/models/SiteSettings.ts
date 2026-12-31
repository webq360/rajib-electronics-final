import mongoose from "mongoose";
const { Schema, model, models } = mongoose;

export interface LogoEntry {
  logoUrl: string;
  logoPublicId: string;
  isActive: boolean;
}

export interface SocialLinkEntry {
  _id?: mongoose.Types.ObjectId;
  platform: string; // e.g. "facebook", "youtube", "whatsapp", "tiktok", "instagram", "messenger", or any custom
  value: string;    // raw value: phone number for whatsapp, URL for others
  label?: string;   // optional display label
}

export interface ContactInfo {
  phones: string[];
  emails: string[];
  location?: string;
  address?: string;
}

export interface SiteSettingsDoc extends mongoose.Document {
  logos: LogoEntry[];
  siteName: string;
  hotline: string;
  contactInfo: ContactInfo;
  socialLinks: SocialLinkEntry[];
  headerCode?: string;
  customHeadCode?: string;
  bodyCode?: string;
  customBodyCode?: string;
  isOnlinePaymentEnabled?: boolean;
}

const LogoSchema = new Schema<LogoEntry>(
  {
    logoUrl: { type: String, required: true },
    logoPublicId: { type: String, required: true },
    isActive: { type: Boolean, default: false },
  },
  { _id: true }
);

const SocialLinkSchema = new Schema<SocialLinkEntry>(
  {
    platform: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
    label: { type: String, default: "" },
  },
  { _id: true }
);

export const DEFAULT_HEADER_CODE = `<!-- Google Tag Manager -->
<script>
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-KPNVLQ88');
</script>
<!-- End Google Tag Manager -->`;

export const DEFAULT_BODY_CODE = `<!-- Google Tag Manager (noscript) -->
<noscript>
<iframe src="https://www.googletagmanager.com/ns.html?id=GTM-KPNVLQ88" height="0" width="0" style="display:none;visibility:hidden"></iframe>
</noscript>
<!-- End Google Tag Manager (noscript) -->`;

const SiteSettingsSchema = new Schema<SiteSettingsDoc>(
  {
    logos: { type: [LogoSchema], default: [] },
    siteName: { type: String, default: "Rajib Electronics" },
    hotline: { type: String, default: "" },
    contactInfo: {
      phones: { type: [String], default: [] },
      emails: { type: [String], default: [] },
      location: { type: String, default: "Ishwardi, Pabna, Rajshahi, Bangladesh" },
      address: { type: String, default: "Ishwardi, Pabna, Rajshahi, Bangladesh" },
    },
    socialLinks: { type: [SocialLinkSchema], default: [] },
    headerCode: { type: String, default: DEFAULT_HEADER_CODE },
    customHeadCode: { type: String, default: DEFAULT_HEADER_CODE },
    bodyCode: { type: String, default: DEFAULT_BODY_CODE },
    customBodyCode: { type: String, default: DEFAULT_BODY_CODE },
    isOnlinePaymentEnabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const SiteSettings =
  (models.SiteSettings as mongoose.Model<SiteSettingsDoc>) ||
  model<SiteSettingsDoc>("SiteSettings", SiteSettingsSchema);
