export interface Template1NavItem {
  id: string;
  label: string;
  href: string;
  icon: "home" | "utensils" | "calendar" | "clock" | "mail";
}

export const template1Data = {
  brandName: "Brand's Name",
  welcomePrefix: "WELCOME",
  welcomeSubjectPrefix: "to",
  menuButtonLabel: "MENU",
  reserveButtonLabel: "RESERVE",
  menuDescription: "Explore our kitchen, seasonal plates, and dining hours.",
  heroImage: {
    src: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1800&q=85",
    alt: "Fine dining plated dish on a dark wooden table",
  },
  navItems: [
    { id: "home", label: "Home", href: "#top", icon: "home" },
    { id: "menu", label: "Menu", href: "#menu", icon: "utensils" },
    { id: "reserve", label: "Reservations", href: "#reserve", icon: "calendar" },
    { id: "hours", label: "Hours & Location", href: "#hours", icon: "clock" },
    { id: "contact", label: "Contact", href: "#contact", icon: "mail" },
  ] satisfies Template1NavItem[],
} as const;
