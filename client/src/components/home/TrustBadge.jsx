import { Star } from "lucide-react";
export default function TrustBadge() {
  return (
    <div className="trust-badge">
      <div className="avatar-stack" aria-hidden="true">
        {["AK", "SH", "MR", "ZA"].map((initials, i) => (
          <span className={`avatar avatar--${i}`} key={initials}>
            {initials}
          </span>
        ))}
      </div>
      <div>
        <div className="trust-stars" aria-hidden="true">
          {Array.from({ length: 5 }, (_, i) => (
            <Star size={13} fill="currentColor" strokeWidth={0} key={i} />
          ))}
        </div>
        <span>Made for players like you</span>
      </div>
    </div>
  );
}
