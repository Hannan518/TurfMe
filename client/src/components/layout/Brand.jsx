import { Link } from "react-router-dom";
export default function Brand() {
  return (
    <Link to="/" className="brand" aria-label="TurfMe home">
      <img
        className="brand__mark"
        src="/turfme-mark.svg?v=pitch"
        width="48"
        height="48"
        alt=""
      />
      <span>
        Turf<span className="brand__accent">Me</span>
      </span>
    </Link>
  );
}
