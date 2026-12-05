import { getRequestContext } from "../../../core/config/request-context.js";
import type { ModuleResolvers } from "./module-resolvers.i.js";

export const commonResolver: ModuleResolvers = {
  Query: {
    version: async () => {
      const gitSha = getRequestContext().config.GIT_SHA as string;
      return gitSha;
    }
  }
};
