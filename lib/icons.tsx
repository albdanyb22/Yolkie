type IconProps = { size?: string };

export function UserIcon({ size = "var(--size-icon-sm)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ width: size, height: size }}>
      <circle cx="12" cy="8" r="3" strokeWidth="2" />
      <path d="M6 19c1.2-2.8 3.2-4 6-4s4.8 1.2 6 4" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function LockIcon({ size = "var(--size-icon-sm)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ width: size, height: size }}>
      <rect x="6" y="11" width="12" height="8" rx="2" strokeWidth="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function ClockIcon({ size = "var(--size-icon-sm)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ width: size, height: size }}>
      <circle cx="12" cy="12" r="8" strokeWidth="2" />
      <path d="M12 8v4.5l2.5 1.5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CheckIcon({ size = "var(--size-icon-xs)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ width: size, height: size }}>
      <path d="M5 12.5 10 17.5 19 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function MinusIcon({ size = "var(--size-icon-xs)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ width: size, height: size }}>
      <path d="M5 12h14" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function SearchIcon({ size = "var(--size-icon-md)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ width: size, height: size }}>
      <circle cx="11" cy="11" r="6" strokeWidth="2" />
      <path d="m16 16 5 5" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function ChevronIcon({ size = "var(--size-icon-md)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ width: size, height: size }}>
      <path d="m6 9 6 6 6-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CloseIcon({ size = "var(--size-icon-sm)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ width: size, height: size }}>
      <path d="M6 6l12 12M18 6 6 18" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function FlashIcon({ size = "var(--size-icon-md)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" style={{ width: size, height: size }}>
      <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
    </svg>
  );
}

export function TrashIcon({ size = "var(--size-icon-sm)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ width: size, height: size }}>
      <path d="M4 7h16M9 7V5h6v2M6 7l1 12h10l1-12M10 11v5M14 11v5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function MoreIcon({ size = "var(--size-icon-sm)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" style={{ width: size, height: size }}>
      <circle cx="6" cy="12" r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="18" cy="12" r="1.6" />
    </svg>
  );
}

export function PlusIcon({ size = "var(--size-icon-sm)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ width: size, height: size }}>
      <path d="M12 5v14M5 12h14" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function CircleCheckIcon({ size = "var(--size-icon-md)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" style={{ width: size, height: size }}>
      <path d="M17.5 10C17.5 5.85786 14.1421 2.5 10 2.5C5.85786 2.5 2.5 5.85786 2.5 10C2.5 14.1421 5.85786 17.5 10 17.5C14.1421 17.5 17.5 14.1421 17.5 10ZM19.1667 10C19.1667 15.0626 15.0626 19.1667 10 19.1667C4.93739 19.1667 0.833333 15.0626 0.833333 10C0.833333 4.93739 4.93739 0.833333 10 0.833333C15.0626 0.833333 19.1667 4.93739 19.1667 10Z" fill="currentColor" />
      <path d="M11.9108 7.74414C12.2362 7.4187 12.7638 7.4187 13.0892 7.74414C13.4146 8.06958 13.4146 8.59709 13.0892 8.92253L9.75586 12.2559C9.43042 12.5813 8.90291 12.5813 8.57747 12.2559L6.91081 10.5892C6.58537 10.2638 6.58537 9.73624 6.91081 9.41081C7.23624 9.08537 7.76376 9.08537 8.08919 9.41081L9.16667 10.4883L11.9108 7.74414Z" fill="currentColor" />
    </svg>
  );
}

export function AlertIcon({ size = "var(--size-icon-md)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" style={{ width: size, height: size }}>
      <path d="M9.99151 1.65509C10.4337 1.65509 10.8684 1.77261 11.2505 1.99526C11.6316 2.21738 11.9472 2.53626 12.1652 2.91973L18.8302 14.5831L18.9075 14.728C19.0765 15.0708 19.1645 15.4487 19.1647 15.8323C19.1648 16.2709 19.0501 16.7024 18.831 17.0823C18.6119 17.4623 18.296 17.7774 17.9163 17.997C17.5366 18.2166 17.1057 18.3327 16.6671 18.3331H3.33299C2.89494 18.3357 2.46389 18.2233 2.08299 18.0068C1.6998 17.789 1.38059 17.4736 1.15851 17.0929C0.936531 16.7123 0.819312 16.2795 0.818337 15.8388C0.81738 15.3992 0.932704 14.9674 1.152 14.5864L7.81785 2.91973C8.03584 2.53613 8.35213 2.21741 8.73338 1.99526C9.11539 1.7727 9.5494 1.65511 9.99151 1.65509ZM9.99151 3.32175C9.84427 3.32178 9.69965 3.3608 9.57241 3.43487C9.44504 3.50909 9.3391 3.61587 9.26642 3.74412L9.2656 3.74656L2.59894 15.4132L2.59649 15.4165C2.52303 15.5437 2.48468 15.6887 2.485 15.8356C2.48539 15.9823 2.52428 16.1263 2.59812 16.2531C2.67215 16.38 2.77882 16.4856 2.90655 16.5582C3.03419 16.6308 3.17887 16.6678 3.32566 16.6665H16.6655C16.8117 16.6663 16.9556 16.6281 17.0822 16.555C17.2086 16.4818 17.3135 16.3763 17.3865 16.2498C17.4596 16.1232 17.4981 15.9793 17.498 15.8331C17.498 15.6869 17.4596 15.5431 17.3865 15.4165L17.3849 15.4132L10.7182 3.74656L10.7166 3.74412C10.6439 3.61593 10.5387 3.50907 10.4114 3.43487C10.2841 3.36066 10.1389 3.32175 9.99151 3.32175Z" fill="currentColor" />
      <path d="M9.16667 10.8333V7.5C9.16667 7.03976 9.53976 6.66667 10 6.66667C10.4602 6.66667 10.8333 7.03976 10.8333 7.5V10.8333C10.8333 11.2936 10.4602 11.6667 10 11.6667C9.53976 11.6667 9.16667 11.2936 9.16667 10.8333Z" fill="currentColor" />
      <path d="M10.0081 13.3333C10.4684 13.3333 10.8415 13.7064 10.8415 14.1667C10.8415 14.6269 10.4684 15 10.0081 15H10C9.53976 15 9.16667 14.6269 9.16667 14.1667C9.16667 13.7064 9.53976 13.3333 10 13.3333H10.0081Z" fill="currentColor" />
    </svg>
  );
}

export function CircleXIcon({ size = "var(--size-icon-md)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" style={{ width: size, height: size }}>
      <path d="M17.5 10C17.5 5.85786 14.1421 2.5 10 2.5C5.85786 2.5 2.5 5.85786 2.5 10C2.5 14.1421 5.85786 17.5 10 17.5C14.1421 17.5 17.5 14.1421 17.5 10ZM19.1667 10C19.1667 15.0626 15.0626 19.1667 10 19.1667C4.93739 19.1667 0.833333 15.0626 0.833333 10C0.833333 4.93739 4.93739 0.833333 10 0.833333C15.0626 0.833333 19.1667 4.93739 19.1667 10Z" fill="currentColor" />
      <path d="M11.9108 6.91081C12.2362 6.58537 12.7638 6.58537 13.0892 6.91081C13.4146 7.23624 13.4146 7.76376 13.0892 8.08919L8.08919 13.0892C7.76376 13.4146 7.23624 13.4146 6.91081 13.0892C6.58537 12.7638 6.58537 12.2362 6.91081 11.9108L11.9108 6.91081Z" fill="currentColor" />
      <path d="M6.91081 6.91081C7.23624 6.58537 7.76376 6.58537 8.08919 6.91081L13.0892 11.9108C13.4146 12.2362 13.4146 12.7638 13.0892 13.0892C12.7638 13.4146 12.2362 13.4146 11.9108 13.0892L6.91081 8.08919C6.58537 7.76376 6.58537 7.23624 6.91081 6.91081Z" fill="currentColor" />
    </svg>
  );
}

export function InfoIcon({ size = "var(--size-icon-md)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ width: size, height: size }}>
      <circle cx="12" cy="12" r="8" strokeWidth="2" />
      <path d="M12 11v5M12 8h.01" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function ChevronLeftIcon({ size = "var(--size-icon-md)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ width: size, height: size }}>
      <path d="m15 6-6 6 6 6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ChevronRightIcon({ size = "var(--size-icon-md)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ width: size, height: size }}>
      <path d="m9 6 6 6-6 6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PlayIcon({ size = "var(--size-icon-md)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" style={{ width: size, height: size }}>
      <path d="M8 6.5v11l10-5.5-10-5.5Z" />
    </svg>
  );
}

export function PauseIcon({ size = "var(--size-icon-md)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" style={{ width: size, height: size }}>
      <path d="M7 6h3v12H7V6Zm7 0h3v12h-3V6Z" />
    </svg>
  );
}

export function TrendUpIcon({ size = "var(--size-icon-xs)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ width: size, height: size }}>
      <path d="M5 16 11 10l4 4 5-7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function TrendDownIcon({ size = "var(--size-icon-xs)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ width: size, height: size }}>
      <path d="M5 8 11 14l4-4 5 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function HeartIcon({ size = "var(--size-icon-xl)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ width: size, height: size }}>
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ShieldIcon({ size = "var(--size-icon-sm)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ width: size, height: size }}>
      <path d="M12 3 5 6v6c0 4.2 2.8 7.2 7 9 4.2-1.8 7-4.8 7-9V6l-7-3Z" strokeWidth="2" strokeLinejoin="round" />
      <path d="m9 12 2 2 4-4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SendIcon({ size = "var(--size-icon-md)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ width: size, height: size }}>
      <path d="M14.5 21.5a.5.5 0 0 0 .94 0l6.5-19a.5.5 0 0 0-.64-.64l-19 6.5a.5.5 0 0 0 0 .94l7.9 3.2a2 2 0 0 1 1.1 1.1l3.2 7.9Z" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

export function BellIcon({ size = "var(--size-icon-md)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ width: size, height: size }}>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function TagIcon({ size = "var(--size-icon-md)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ width: size, height: size }}>
      <path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4L12.6 2.6Z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="7.5" cy="7.5" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ArrowLeftIcon({ size = "var(--size-icon-md)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ width: size, height: size }}>
      <path d="M19 12H5M12 19l-7-7 7-7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function EllipsisVerticalIcon({ size = "var(--size-icon-md)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" style={{ width: size, height: size }}>
      <circle cx="12" cy="6" r="1.4" />
      <circle cx="12" cy="12" r="1.4" />
      <circle cx="12" cy="18" r="1.4" />
    </svg>
  );
}

export function ImageIcon({ size = "var(--size-icon-sm)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ width: size, height: size }}>
      <rect x="4" y="5" width="16" height="14" rx="2" strokeWidth="2" />
      <circle cx="9" cy="10" r="1.5" strokeWidth="2" />
      <path d="m7 16 3.5-3.5 2.5 2.5 2-2L17 16" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PhoneIcon({ size = "var(--size-icon-sm)" }: IconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" style={{ width: size, height: size }}>
      <rect x="7" y="3" width="10" height="18" rx="2" strokeWidth="2" />
      <path d="M11 18h2" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function SpinnerIcon({ size = "var(--size-spinner-sm)" }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      style={{ width: size, height: size, animation: "ds-spin 0.8s linear infinite" }}
    >
      <circle cx="12" cy="12" r="8" strokeWidth="2" opacity="var(--opacity-20)" />
      <path d="M20 12a8 8 0 0 0-8-8" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
