export interface LocalizedString {
  en: string;
  bn: string;
}

export interface Batch {
  id: number;
  title: LocalizedString;
  crop: LocalizedString;
  district: LocalizedString;
  date: LocalizedString;
  farm: LocalizedString;
  price: number;
  stock: number;
  image: string;
}
