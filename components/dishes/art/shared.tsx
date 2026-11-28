import type { ReactNode } from "react";

export type DishArt = {
  my: string;
  viewBox: string;
  picture: ReactNode;
};

export const BOWL = (
  <path d="M30 62 q0 62 70 62 q70 0 70 -62 Z" fill="#FFF8EC" stroke="#5A3A22" strokeWidth="3" />
);
