import { siteName } from "./site";

export const appConfig = {
  name: siteName,
  environment: import.meta.env.MODE,
} as const;
