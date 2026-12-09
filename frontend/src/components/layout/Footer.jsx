import { Link } from "react-router-dom";
import Container from "./Container";

const year = new Date().getFullYear();

export default function Footer() {
  return (
    <footer id="contact" className="border-t border-slate-200 bg-white py-8">
      <Container className="flex flex-col items-center gap-3 text-center text-sm text-slate-600 sm:flex-row sm:justify-between sm:text-left">
        <p>CampusConnect — Connect • Share • Grow</p>
        <div className="flex items-center gap-4">
          <Link to="/terms" className="hover:text-brand-600 hover:underline">
            Terms &amp; Conditions
          </Link>
          <p>&copy; {year} CampusConnect</p>
        </div>
      </Container>
    </footer>
  );
}
