import { useQuery } from "@tanstack/react-query";
import { customFetch } from "@/api-client/custom-fetch";

export const defaults = {
  name: "Sone Gems",
  phone: "+94 77 490 2168",
  email: "sonezbusiness@gmail.com",
  location: "Colombo 03, Sri Lanka",
  announcement: "Island-wide delivery",
  story: "At Sone Gems in Colombo, we start with the stone itself. A shade of blue, a line of silk or a change of colour in the light can be the reason one gem stays with you.",
  chat: true,
};
export type Store = typeof defaults;
export const storeKey = ["storefront"] as const;
const path = "/api/settings/storefront";

export function useStoreSettings() {
  return useQuery({
    queryKey: storeKey,
    queryFn: async () => {
      const data = await customFetch<{store: Store | null}>(path, {method:"GET"});
      if (!data || !("store" in data)) throw new Error("Missing settings");
      return data.store ?? defaults;
    },
    staleTime: 60000,
    retry: 1,
  });
}

export function useShop() {
  const store = useStoreSettings().data ?? defaults;
  const number = store.phone.replaceAll(" ", "");
  return {...store, tel: "tel:"+number, whatsapp:"https://wa.me/"+number.slice(1)};
}

export async function saveStore(store: Store) {
  const result = await customFetch<{store: Store}>(path, {
    method:"PUT", headers:{"Content-Type":"application/json"}, body:JSON.stringify(store),
  });
  if (!result?.store) throw new Error("Missing save confirmation");
  return result.store;
}
