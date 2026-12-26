import Button from "../components/ui/Button.jsx";
export default function NotFoundPage() {
  return (
    <section className="inner-page content-width empty-state">
      <span className="eyebrow">404 · Out of bounds.</span>
      <h1>
        Let’s get you
        <br />
        <span>back in the game.</span>
      </h1>
      <p>That page isn’t on this pitch.</p>
      <Button to="/">Back to Home</Button>
    </section>
  );
}
