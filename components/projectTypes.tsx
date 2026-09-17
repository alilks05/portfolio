// components/projectTypes.ts

export type LeftMedia =
  | { type: "image"; src: string; alt?: string }
  | { type: "video"; src: string; poster?: string }
  | { type: "cad"; src: string; poster?: string; alt?: string };

export type CaseBlock = {
  title: string;
  bullets: string[];
  leftMedia?: LeftMedia | null;
  leftLabel?: string;
};

export type CaseTab = {
  key: "mechanical" | "hardware" | "software";
  label: string;
  blocks: CaseBlock[];
};

/* JetsonHub-style engineering story */
export type StoryStat = {
  label: string;
  value: string;
};

export type StoryStep = {
  number: string;
  eyebrow?: string;
  title: string;
  description?: string;
  bullets?: string[];

  image?: {
    src: string;
    alt?: string;
  };

  stats?: StoryStat[];

  highlight?: string;

  // Optional architecture / process flow
  flow?: string[];
};

export type Project = {
  id: string;
  title: string;

  longDescription?: string;

  gallery?: { src: string; alt?: string }[];

  cornerCad?: { src: string; alt?: string };

  tabs?: CaseTab[];

  // Optional vertical engineering roadmap
  story?: StoryStep[];
};