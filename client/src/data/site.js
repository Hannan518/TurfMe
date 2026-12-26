export const navigation = [
  { label: "Home", to: "/" },
  { label: "About", to: "/#how-it-works" },
  { label: "Partner With Us", to: "/partner" },
  { label: "Our Community", to: "/#community" },
];

export const sports = ["Futsal", "Cricket", "Padel"];
export const areas = [
  "DHA",
  "Johar Town",
  "Gulberg",
  "Model Town",
  "Bahria Town",
];
export const currency = (amount) =>
  new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(amount);

export const demoVenues = [
  {
    _id: "demo-greenline",
    slug: "greenline-futsal-arena",
    name: "GreenLine Futsal Arena",
    area: "DHA",
    address: "DHA, Lahore",
    description:
      "Floodlit five-a-side pitches, a smooth playing surface and space for your squad.",
    image: "/venues/futsal.jpg",
    amenities: ["Floodlights", "Parking", "Washrooms"],
    grounds: [
      {
        name: "Futsal Ground A",
        sport: "Futsal",
        hourlyRate: 3500,
        peakRate: 5000,
      },
    ],
  },
  {
    _id: "demo-johar",
    slug: "johar-sports-turf",
    name: "Johar Sports Turf",
    area: "Johar Town",
    address: "Johar Town, Lahore",
    description:
      "An open-air cricket ground for an evening of big shots and friendly rivalries.",
    image: "/venues/ground.jpg",
    amenities: ["Floodlights", "Seating", "Parking"],
    grounds: [
      {
        name: "Cricket Ground",
        sport: "Cricket",
        hourlyRate: 2800,
        peakRate: 4000,
      },
    ],
  },
  {
    _id: "demo-gulberg",
    slug: "gulberg-padel-club",
    name: "Gulberg Padel Club",
    area: "Gulberg",
    address: "Gulberg, Lahore",
    description:
      "Bring a partner, find your rhythm and make the court your own.",
    image: "/venues/ground.jpg",
    amenities: ["Equipment rental", "Washrooms", "Seating"],
    grounds: [
      {
        name: "Padel Court 1",
        sport: "Padel",
        hourlyRate: 5000,
        peakRate: 6500,
      },
    ],
  },
];

export const time = (stamp) =>
  new Date(stamp).toLocaleTimeString("en-US", {
    timeZone: "Asia/Karachi",
    hour: "numeric",
    minute: "2-digit",
  });
export const dateLabel = (stamp) =>
  new Date(stamp).toLocaleDateString("en-GB", {
    timeZone: "Asia/Karachi",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
