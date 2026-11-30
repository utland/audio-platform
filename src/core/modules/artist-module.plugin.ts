import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";

const artistModulePlugin = async (fastify: FastifyInstance) => {
  // Implementation of the artist module plugin
};

export default fp(artistModulePlugin);
