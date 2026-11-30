import "dotenv/config";
import Fastify from "fastify";
import type { TypeBoxTypeProvider } from "@fastify/type-provider-typebox";


const bootstrap = () => {
    const fastify = Fastify({
        logger: true
    }).withTypeProvider<TypeBoxTypeProvider>();

    fastify.listen({ port: 3000}, (err, address) => {
        if (err) {
            fastify.log.error(err);
            process.exit(1);
        }
        
        fastify.log.info(`Server listening at ${address}`);
    })
}

bootstrap();