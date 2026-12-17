import { StarIcon } from "./icons";

export default function StarRating({
  rating,
  size = 13,
  showValue = false,
  count,
}: {
  rating: number;
  size?: number;
  showValue?: boolean;
  count?: number;
}) {
  const rounded = Math.round(rating);
  return (
    <span className="star-rating" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      <span className="stars">
        {[1, 2, 3, 4, 5].map((i) => (
          <StarIcon
            key={i}
            size={size}
            className={i <= rounded ? "star star--on" : "star"}
          />
        ))}
      </span>
      {showValue && (
        <span className="star-value">
          {rating.toFixed(1)}
          {count !== undefined ? ` (${count})` : ""}
        </span>
      )}
    </span>
  );
}
