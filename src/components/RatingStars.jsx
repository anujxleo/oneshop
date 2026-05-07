export default function RatingStars({ rating }) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating - fullStars >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  const starsDisplay =
    "★".repeat(fullStars) + (hasHalfStar ? "☆" : "") + "☆".repeat(emptyStars);

  return (
    <div className="rating" aria-label={`${rating} out of 5 stars`}>
      <div className="rating__stars">{starsDisplay}</div>
      <span className="rating__value">{rating.toFixed(1)}</span>
    </div>
  );
}
