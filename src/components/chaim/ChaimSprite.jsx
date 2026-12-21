import React, { useContext } from 'react';
import { CartContext } from '../../context/context';
import { ChaimContext } from './ChaimContext';
import {
  CHAIM_GRID_COLS,
  CHAIM_GRID_ROWS,
  chaimPoses,
  getChaimOutfit,
} from './chaimConfig';
import './chaim.css';

const formatSize = (size) => (typeof size === 'number' ? `${size}px` : size);

/**
 * Renders one pose from a 3x2 Chaim character sprite sheet without pose jitter.
 *
 * @param {object} props
 * @param {string} [props.outfit] - Outfit ID from chaimOutfits (defaults to ChaimContext.selectedOutfit or 'classic')
 * @param {'wave'|'didYouKnow'|'thinking'|'excited'|'pointing'|'scroll'} [props.pose='wave']
 * @param {number|string} [props.size=96] - Width and height of the square sprite cell
 * @param {boolean} [props.flip=false] - Mirror horizontally when needed
 * @param {boolean} [props.decorative=false] - Hide from assistive tech when accompanied by visible label
 * @param {string} [props.alt] - Custom accessible label
 * @param {string} [props.className='']
 * @param {object} [props.style]
 */
const ChaimSprite = ({
  outfit,
  pose = 'wave',
  size = 96,
  flip = false,
  decorative = false,
  alt,
  className = '',
  style,
  ...rest
}) => {
  const chaimCtx = useContext(ChaimContext);
  const cartCtx = useContext(CartContext);
  const lang = cartCtx?.lang === 'en' ? 'en' : 'he';

  const resolvedOutfit = getChaimOutfit(outfit ?? chaimCtx?.selectedOutfit);
  const resolvedPose = chaimPoses[pose] ?? chaimPoses.wave;

  const posX = (resolvedPose.col / (CHAIM_GRID_COLS - 1)) * 100;
  const posY = (resolvedPose.row / (CHAIM_GRID_ROWS - 1)) * 100;
  const dimension = formatSize(size);

  const defaultLabel =
    lang === 'he'
      ? `חיים בלבוש ${resolvedOutfit.name.he} — ${resolvedPose.label.he}`
      : `Chaim in ${resolvedOutfit.name.en} outfit — ${resolvedPose.label.en}`;

  const classes = [
    'chaim-sprite',
    flip ? 'chaim-sprite--flipped' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span
      className={classes}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? 'true' : undefined}
      aria-label={decorative ? undefined : (alt ?? defaultLabel)}
      style={{
        width: dimension,
        height: dimension,
        backgroundImage: `url(${resolvedOutfit.imagePath})`,
        backgroundPosition: `${posX}% ${posY}%`,
        ...style,
      }}
      {...rest}
    />
  );
};

export default ChaimSprite;
