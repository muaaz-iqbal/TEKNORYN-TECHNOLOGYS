import { ButtonLink } from "@/components/ui";
export default function NotFound() {
  return (
    <section className="container section empty-state" style={{ border: 0 }}>
      <p className="eyebrow" style={{ justifyContent: "center" }}>
        404 · PAGE NOT FOUND
      </p>
      <h1 style={{ fontSize: 48, marginBottom: 20 }}>A little off the path.</h1>
      <p>This page isn’t here. Let’s get you back to something useful.</p>
      <ButtonLink href="/">Back to home</ButtonLink>
    </section>
  );
}
