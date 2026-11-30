import type { Metadata } from "next";
import NotFoundExperience from "@/components/not-found/NotFoundExperience";

export const metadata: Metadata = {
  title: "404 - Room Not Found",
  description:
    "Room 404 is vacant. Head back to RentPGMS Home to manage rooms, tenants, and automated rent collection.",
};

export default function NotFound() {
  return <NotFoundExperience />;
}
