import { logger } from "../lib/logger.js";

export interface EnvioClient {
  ping(): Promise<boolean>;
}

export function createEnvioClient(url: string, token: string): EnvioClient {
  return {
    async ping() {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ query: "{ __typename }" }),
        });
        if (!res.ok) return false;
        const data = await res.json();
        return !!data?.data?.__typename;
      } catch (err) {
        logger.error({ err, msg: "envio ping failed" });
        return false;
      }
    },
  };
}
