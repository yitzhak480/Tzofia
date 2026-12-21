import React, { useContext } from 'react';
import { CartContext } from '../../context/context';
import {
  CHAIM_GRID_COLS,
  CHAIM_GRID_ROWS,
  CHAIM_PROPS_IMAGE,
  chaimProps,
} from './chaimConfig';
import './chaim.css';

const formatSize = (size) => (typeof size === 'number' ? `${size}px` : size);

/**
 * Renders one prop icon from the 3x2 Chaim props sprite sheet (`public/chaim/props.webp`).
 *
 * @param {object} props
 * @param {'chartTorah'|'lightbulb'|'question'|'exclamation'|'magnifier'|'chartTalmud'} props.prop
 * @param {number|string} [props.size=48] - Width and height of the square prop cell
 * @param {boolean} [props.flip=false] - Mirror horizontally when needed
 * @param {boolean} [props.decorative=false] - Hide from assistive tech when purely decorative
 * @param {string} [props.alt] - Custom accessible label
 * @param {string} [props.className='']
 * @param {object} [props.style]
 */
const ChaimProp = ({
  prop = 'lightbulb',
  size = 48,
  flip = false,
  decorative = false,
  alt,
  className = '',
  style,
  ...rest
}) => {
  const cartCtx = useContext(CartContext);
  const lang = cartCtx?.lang === 'en' ? 'en' : 'he';

  const resolvedProp = chaimProps[prop] ?? chaimProps.lightbulb;

  const posX = (resolvedProp.col / (CHAIM_GRID_COLS - 1)) * 100;
  const posY = (resolvedProp.row / (CHAIM_GRID_ROWS - 1)) * 100;
  const dimension = formatSize(size);

  const classes = [
    'chaim-prop',
    flip ? 'chaim-prop--flipped' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <span
      className={classes}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? 'true' : undefined}
      aria-label={decorative ? undefined : (alt ?? resolvedProp.label[lang])}
      style={{
        width: dimension,
        height: dimension,
        backgroundImage: `url(${CHAIM_PROPS_IMAGE})`,
        backgroundPosition: `${posX}% ${posY}%`,
        ...style,
      }}
      {...rest}
    />
  );
};

export default ChaimProp;
