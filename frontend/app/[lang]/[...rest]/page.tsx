import { notFound } from "next/navigation";

// Unknown deep URLs: render the localized 404 page of this language.
export default function CatchAllPage() {
  notFound();
}
