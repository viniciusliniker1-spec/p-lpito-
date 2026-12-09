import type { ReactNode } from "react";

interface IconProps { size?: number; className?: string }

function Svg({ size = 24, className, children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {children}
    </svg>
  );
}

export const IconHome = (p: IconProps) => (
  <Svg {...p}><path d="M4 11.2 12 4l8 7.2" /><path d="M6 10v9.5h12V10" /><path d="M10 19.5v-5h4v5" /></Svg>
);
export const IconThemes = (p: IconProps) => (
  <Svg {...p}><path d="M9 18h6" /><path d="M10 21h4" /><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" /></Svg>
);
export const IconBible = (p: IconProps) => (
  <Svg {...p}><path d="M12 6.5C10 5 7 4.6 4 5v13c3-.4 6 0 8 1.5 2-1.5 5-1.9 8-1.5V5c-3-.4-6 0-8 1.5Z" /><path d="M12 6.5v13" /></Svg>
);
export const IconLibrary = (p: IconProps) => (
  <Svg {...p}><path d="M5 4v16" /><path d="M10 4v16" /><path d="m14.5 5.5 4.2-1 3 14.5-4.2 1Z" /><path d="M3 20h8" /></Svg>
);
export const IconSettings = (p: IconProps) => (
  <Svg {...p}><path d="M4 7h9" /><path d="M17 7h3" /><circle cx="15" cy="7" r="2" /><path d="M4 17h3" /><path d="M11 17h9" /><circle cx="9" cy="17" r="2" /></Svg>
);
export const IconPen = (p: IconProps) => (
  <Svg {...p}><path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19Z" /><path d="m14.5 6.5 3 3" /></Svg>
);
export const IconSearch = (p: IconProps) => (
  <Svg {...p}><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></Svg>
);
export const IconStar = ({ filled, ...p }: IconProps & { filled?: boolean }) => (
  <Svg {...p}>
    <path
      d="m12 4 2.4 5 5.4.7-4 3.8 1 5.4L12 16.3 7.2 18.9l1-5.4-4-3.8 5.4-.7Z"
      fill={filled ? "currentColor" : "none"}
    />
  </Svg>
);
export const IconTrash = (p: IconProps) => (
  <Svg {...p}><path d="M5 7h14" /><path d="M9 7V5h6v2" /><path d="m7 7 1 13h8l1-13" /></Svg>
);
export const IconChevronLeft = (p: IconProps) => (<Svg {...p}><path d="m14 6-6 6 6 6" /></Svg>);
export const IconChevronRight = (p: IconProps) => (<Svg {...p}><path d="m10 6 6 6-6 6" /></Svg>);
export const IconChevronDown = (p: IconProps) => (<Svg {...p}><path d="m6 10 6 6 6-6" /></Svg>);
export const IconArrowRight = (p: IconProps) => (<Svg {...p}><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></Svg>);
export const IconClose = (p: IconProps) => (<Svg {...p}><path d="m6 6 12 12M18 6 6 18" /></Svg>);
export const IconDownload = (p: IconProps) => (<Svg {...p}><path d="M12 4v11" /><path d="m7 11 5 5 5-5" /><path d="M5 20h14" /></Svg>);
export const IconUpload = (p: IconProps) => (<Svg {...p}><path d="M12 16V5" /><path d="m7 9 5-5 5 5" /><path d="M5 20h14" /></Svg>);
export const IconCopy = (p: IconProps) => (<Svg {...p}><rect x="9" y="9" width="10" height="11" rx="2" /><path d="M15 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2" /></Svg>);
export const IconEye = (p: IconProps) => (<Svg {...p}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="2.8" /></Svg>);
export const IconEyeOff = (p: IconProps) => (<Svg {...p}><path d="M4 4l16 16" /><path d="M9.5 6a9 9 0 0 1 2.5-.5c6 0 9.5 6.5 9.5 6.5a15 15 0 0 1-2.8 3.5M6.2 7.6A15 15 0 0 0 2.5 12S6 18.5 12 18.5a9 9 0 0 0 3.5-.7" /><path d="M10 10a2.8 2.8 0 0 0 4 4" /></Svg>);
export const IconBook = (p: IconProps) => (<Svg {...p}><path d="M6 4h11a1 1 0 0 1 1 1v14H7a1 1 0 0 1-1-1Z" /><path d="M6 18a1 1 0 0 1 1-1h11" /></Svg>);
