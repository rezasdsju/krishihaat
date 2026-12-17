export const siteConfig = {
  name: "KrishiHaat",
  tagline: "Farm-to-Home Harvest Pre-Order Platform",
  description:
    "Pre-order this season's harvest straight from verified Bangladeshi farmers. Fresh crops, fair prices and traceable farm-to-home delivery.",
  url:
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    "https://krishihaat.vercel.app",
  email: "hello@krishihaat.com",
  phone: "+880 1700-000000",
  address: "House 12, Road 5, Dhanmondi, Dhaka 1205, Bangladesh",
  locale: "en_BD",
  keywords: [
    "KrishiHaat",
    "harvest pre-order Bangladesh",
    "buy from farmers online",
    "fresh vegetables Bangladesh",
    "farm to home",
    "agriculture marketplace",
    "harvest batch",
  ],
};

export function absoluteUrl(path = "/") {
  return `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
}
