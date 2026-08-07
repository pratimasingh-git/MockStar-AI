import logoImg from '../../assets/mockstar-logo.jpeg';

export function MockStarLogo({ size = 16 }: { size?: number }) {
  return (
    <img
      src={logoImg}
      alt="MockStar"
      width={size}
      height={size}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.28,
        objectFit: 'cover',
        display: 'block',
        flexShrink: 0,
      }}
    />
  );
}
