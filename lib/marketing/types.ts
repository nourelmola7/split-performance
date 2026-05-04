export type Service = {
  blurb: string;
  title: string;
};

export type LeadFormValues = {
  age: string;
  injury: string;
  name: string;
  nearestCompetition: string;
  notes: string;
  phone: string;
  selectedService: string;
  sportType: string;
};

export type SubmittedLead = LeadFormValues & {
  createdAt: string;
  id: string;
};

export type MagazinePostType = "RESULT" | "POST";

export type MagazinePost = {
  caption: string;
  date: string;
  id: string;
  imageUrl: string;
  type: MagazinePostType;
  competition?: string;
  position?: string;
};
