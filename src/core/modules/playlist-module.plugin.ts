import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";

const playlistModulePlugin = async (fastify: FastifyInstance) => {
  // Implementation of the playlist module plugin
};

export default fp(playlistModulePlugin);
