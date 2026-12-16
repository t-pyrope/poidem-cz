import { usePathname, useRouter, useSearchParams } from "next/navigation";

export const useUpdateParams = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const updateParams = (changes: {
    category?: string;
    organization?: string;
    from?: string;
    to?: string;
    lang?: string;
  }) => {
    const params = new URLSearchParams(searchParams);
    params.delete("limit");

    Object.entries(changes).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });

    const query = params.toString();

    router.push(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };

  return {
    updateParams,
  };
};
