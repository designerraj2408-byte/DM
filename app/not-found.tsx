import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card narrow">
      <h1>Page not found</h1>
      <p><Link href="/">Go to the test page</Link></p>
    </div>
  );
}
