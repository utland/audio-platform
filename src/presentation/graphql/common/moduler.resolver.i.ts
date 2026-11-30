import type { FastifyInstance } from "fastify";
import type { GraphQLFieldResolver } from "graphql";

export interface GraphQLContext {
    fastify: FastifyInstance;
}

export interface MutationReturnType {
    message: string;
}

export type Resolver<TArgs = any, TParent = any, TResult = any> = 
    GraphQLFieldResolver<TParent, GraphQLContext, TArgs, Promise<TResult> | TResult>;

export interface ModuleResolvers {
    Query?: Record<string, Resolver>;
    Mutation?: Record<string, Resolver<any, any, MutationReturnType>>;
    [typeName: string]: Record<string, Resolver>;
}