export interface Template2NavItem {
  id: string;
  label: string;
  href: string;
}

export interface Template2ChromeData {
  brandName: string;
  homeHref: string;
  reserveHref: string | null;
  navItems: Template2NavItem[];
}

export interface Template2HeroDish {
  id: string;
  name: string;
  price: string;
  badgeText: string;
  imageUrl: string;
  alt: string;
}

export interface Template2AboutData {
  heading: string;
  paragraphs: string[];
  image: {
    src: string;
    alt: string;
  };
  experience: {
    value: string;
    label: string;
  };
  signOff: string;
}

export interface Template2HomeData {
  chrome: Template2ChromeData;
  eyebrow: string;
  headline: string;
  subtitle: string;
  primaryCta: {
    label: string;
    href: string;
  };
  dishes: Template2HeroDish[];
  callouts: {
    top: string;
    bottom: string;
  };
  about: Template2AboutData;
}
