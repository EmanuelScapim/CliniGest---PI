export default function AvatarPlaceholder({
  size = 191,
  width = size,
  height = size,
  label,
  backgroundColor = '#E5E5E5',
  foregroundColor = '#797979',
  ...svgProps
}) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 191 191"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...svgProps}
    >
      <rect width="191" height="191" rx="95.5" fill={backgroundColor} />
      <path
        d="M92.3011 88.3744C105.024 88.3744 115.337 77.8132 115.337 64.7853C115.337 51.7575 105.024 41.1963 92.3011 41.1963C79.5787 41.1963 69.2651 51.7575 69.2651 64.7853C69.2651 77.8132 79.5787 88.3744 92.3011 88.3744Z"
        fill={foregroundColor}
      />
      <path
        d="M58.4511 107.947C36.8762 125.461 60.1107 152.042 87.8997 152.042H96.7247C124.496 152.042 147.73 125.49 126.182 107.97C116.856 100.387 105.091 95.865 92.3035 95.865C79.5294 95.865 67.7748 100.378 58.4511 107.947Z"
        fillRule="evenodd"
        clipRule="evenodd"
        fill={foregroundColor}
      />
    </svg>
  );
}
