import type { ModuleResolvers } from "./module-resolvers.i.js";

export const commonResolver: ModuleResolvers = {
  Query: {
    health: async () => {
      return "ok";
    }
  }
};
