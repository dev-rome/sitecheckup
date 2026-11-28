/** Site-wide values. Placeholders until the real details are decided (see README). */
export const site = {
  name: "SiteCheckup",
  ownerName: "[YOUR NAME]",
  /** Cal.com "Free website review (15 min)" event. Placeholder until the account exists. */
  bookingUrl: "#book",
} as const;

/** Business types offered on the home form, with the brief's default assumptions. */
export const businessTypes = [
  {
    id: "home-services",
    label: "Home services (plumber, HVAC, landscaping…)",
    visitors: 400,
    value: 450,
    conversion: 0.03,
  },
  {
    id: "barbershop",
    label: "Barbershop",
    visitors: 600,
    value: 35,
    conversion: 0.05,
  },
  {
    id: "salon",
    label: "Salon / spa",
    visitors: 700,
    value: 80,
    conversion: 0.04,
  },
  {
    id: "restaurant",
    label: "Restaurant / café",
    visitors: 1500,
    value: 30,
    conversion: 0.04,
  },
  {
    id: "dental",
    label: "Dental / medical",
    visitors: 800,
    value: 250,
    conversion: 0.03,
  },
  {
    id: "retail",
    label: "Retail shop",
    visitors: 1000,
    value: 45,
    conversion: 0.02,
  },
  {
    id: "other",
    label: "Other local business",
    visitors: 500,
    value: 100,
    conversion: 0.03,
  },
] as const;
