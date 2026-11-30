import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";

const albumModulePlugin = async (fastify: FastifyInstance) => {
  // Implementation of the album module plugin
};

export default fp(albumModulePlugin);
