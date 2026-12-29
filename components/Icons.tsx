type IconProps = { className?: string };

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function IconLayers({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M12 3.5 4 7.5 12 11.5 20 7.5 12 3.5Z" />
      <path d="M4 12 12 16 20 12" />
      <path d="M4 16.5 12 20.5 20 16.5" />
    </svg>
  );
}

export function IconFlow({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="3.5" y="4" width="6" height="6" rx="1.2" />
      <rect x="14.5" y="14" width="6" height="6" rx="1.2" />
      <path d="M9.5 7H13a3 3 0 0 1 3 3v4" />
    </svg>
  );
}

export function IconWindow({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <rect x="3.5" y="5" width="17" height="14" rx="1.5" />
      <path d="M3.5 9h17" />
      <path d="M7 7h.01M10 7h.01" />
    </svg>
  );
}

export function IconShield({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M12 3.5 19 6.5v5.2c0 4.2-2.8 7.2-7 8.8-4.2-1.6-7-4.6-7-8.8V6.5L12 3.5Z" />
      <path d="M9 12.2 11 14.2 15.2 10" />
    </svg>
  );
}

export function IconUsers({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <circle cx="9" cy="9" r="2.5" />
      <path d="M4.5 18.5c.6-2.4 2.4-3.7 4.5-3.7s3.9 1.3 4.5 3.7" />
      <circle cx="16.5" cy="9.5" r="2" />
      <path d="M16 14.8c1.6.2 2.9 1.2 3.5 3.2" />
    </svg>
  );
}

export function IconChart({ className }: IconProps) {
  return (
    <svg {...base} className={className}>
      <path d="M4 19.5h16" />
      <path d="M7 16.5v-4" />
      <path d="M12 16.5v-8" />
      <path d="M17 16.5v-6" />
    </svg>
  );
}

const byId = {
  accounting: IconChart,
  control: IconShield,
  reporting: IconWindow,
  data: IconLayers,
  warehouse: IconLayers,
  loader: IconFlow,
  ewa: IconWindow,
  modules: IconUsers,
  dwh: IconLayers,
  aml: IconShield,
  client: IconUsers,
  risk: IconChart,
};

export function SolutionIcon({ id, className }: { id: string; className?: string }) {
  const Icon = byId[id as keyof typeof byId] ?? IconLayers;
  return <Icon className={className} />;
}
