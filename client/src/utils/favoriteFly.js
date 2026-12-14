
export const FAVORITE_FLY_EVENT = 'rb:favorite-fly';

export const triggerFavoriteFly = ({
  x,
  y,
  imageUrl = '',
  showOriginHeart = true,
  action = 'add',
}) => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(FAVORITE_FLY_EVENT, {
      detail: {
        x: Number.isFinite(x) ? x : window.innerWidth / 2,
        y: Number.isFinite(y) ? y : window.innerHeight / 2,
        imageUrl,
        showOriginHeart,
        action,
      },
    })
  );
};
