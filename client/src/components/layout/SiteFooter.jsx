import { Link } from "react-router-dom";
import Brand from "./Brand.jsx";
export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="content-width footer-inner">
        <div>
          <Brand />
          <p>Your city. Your game. Your ground.</p>
        </div>
        <div className="footer-links">
          <Link to="/venues">Find a ground</Link>
          <Link to="/partner">List your venue</Link>
          <Link to="/contact">Get in touch</Link>
        </div>
        <small>
          © {new Date().getFullYear()} TurfMe
          <br />
          Made for the game. Made for Lahore.
        </small>
      </div>
    </footer>
  );
}
