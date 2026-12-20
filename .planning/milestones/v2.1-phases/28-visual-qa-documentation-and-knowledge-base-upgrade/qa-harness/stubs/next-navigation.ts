// next/navigation stub for the harness: only RefreshDraft imports useRouter
// and the harness path never renders it, but the bundle must resolve.
export function useRouter(): {
  refresh: () => void;
  push: () => void;
  replace: () => void;
  back: () => void;
  prefetch: () => void;
} {
  return {
    refresh: () => {},
    push: () => {},
    replace: () => {},
    back: () => {},
    prefetch: () => {},
  };
}

export function usePathname(): string {
  return "/";
}

export function useSearchParams(): URLSearchParams {
  return new URLSearchParams();
}
