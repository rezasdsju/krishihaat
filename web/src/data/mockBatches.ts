import type { Batch } from "@/types/batch";

export const MOCK_BATCHES: readonly Batch[] = [
  {
    id: 101,
    title: { en: "Morning Harvest Spinach", bn: "সকালের তাজা পালং শাক" },
    crop: { en: "Spinach", bn: "পালং শাক" },
    district: { en: "Rangpur", bn: "রংপুর" },
    date: { en: "24 Dec 2026", bn: "২৪ ডিসেম্বর ২০২৬" },
    farm: { en: "Meghna Green Farm", bn: "মেঘনা গ্রিন ফার্ম" },
    price: 45,
    stock: 120,
    image:
      "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: 102,
    title: { en: "Naturally Ripened Tomatoes", bn: "প্রাকৃতিকভাবে পাকা টমেটো" },
    crop: { en: "Tomato", bn: "টমেটো" },
    district: { en: "Bogura", bn: "বগুড়া" },
    date: { en: "28 Dec 2026", bn: "২৮ ডিসেম্বর ২০২৬" },
    farm: { en: "Red Soil Agro", bn: "রেড সোয়েল অ্যাগ্রো" },
    price: 60,
    stock: 340,
    image:
      "https://images.unsplash.com/photo-1561136594-7f68413baa99?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: 103,
    title: { en: "Sweet Winter Carrots", bn: "মিষ্টি শীতের গাজর" },
    crop: { en: "Carrot", bn: "গাজর" },
    district: { en: "Jashore", bn: "যশোর" },
    date: { en: "30 Dec 2026", bn: "৩০ ডিসেম্বর ২০২৬" },
    farm: { en: "Shapla Organic", bn: "শাপলা অর্গানিক" },
    price: 55,
    stock: 210,
    image:
      "https://images.unsplash.com/photo-1447175008436-054170c2e979?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: 104,
    title: { en: "Fresh Purple Brinjal", bn: "তাজা বেগুন" },
    crop: { en: "Brinjal", bn: "বেগুন" },
    district: { en: "Cumilla", bn: "কুমিল্লা" },
    date: { en: "02 Jan 2027", bn: "২ জানুয়ারি ২০২৭" },
    farm: { en: "Nodi Valley Farm", bn: "নদী ভ্যালি ফার্ম" },
    price: 50,
    stock: 180,
    image:
      "https://images.unsplash.com/photo-1615484477778-ca3b77940c25?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: 105,
    title: { en: "Village Potatoes", bn: "গ্রামীণ আলু" },
    crop: { en: "Potato", bn: "আলু" },
    district: { en: "Munshiganj", bn: "মুন্সিগঞ্জ" },
    date: { en: "05 Jan 2027", bn: "৫ জানুয়ারি ২০২৭" },
    farm: { en: "Bondhon Agro", bn: "বন্ধন অ্যাগ্রো" },
    price: 35,
    stock: 500,
    image:
      "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: 106,
    title: { en: "Crisp Green Cucumbers", bn: "কাঁচা তাজা শসা" },
    crop: { en: "Cucumber", bn: "শসা" },
    district: { en: "Tangail", bn: "টাঙ্গাইল" },
    date: { en: "08 Jan 2027", bn: "৮ জানুয়ারি ২০২৭" },
    farm: { en: "Green Horizon", bn: "গ্রিন হরাইজন" },
    price: 42,
    stock: 260,
    image:
      "https://images.unsplash.com/photo-1604977042946-1eecc30f269e?auto=format&fit=crop&w=900&q=85",
  },
];
