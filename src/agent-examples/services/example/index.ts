import { Context, Effect, Layer } from "effect";
import { SqlClient, SqlSchema } from "effect/sql";

import {
  CreateExampleRequest,
  ExampleSchema,
  FindExampleRequest,
  FindExamplesRequest,
  UpdateExampleRequest,
} from "./schema";

export class Examples extends Context.Service<Examples>()(
  "agent-examples/Examples",
  {
    make: Effect.gen(function* () {
      const sql = (yield* SqlClient.SqlClient).withoutTransforms();
      const columns = sql`
        id, user_id AS "userId", name, description, active,
        created_at AS "createdAt", updated_at AS "updatedAt"
      `;

      const find = SqlSchema.findAll({
        Request: FindExamplesRequest,
        Result: ExampleSchema,
        execute: ({ userId }) => sql`
          SELECT ${columns}
          FROM examples
          WHERE user_id = ${userId}
          ORDER BY created_at
        `,
      });

      const findOne = SqlSchema.findOneOption({
        Request: FindExampleRequest,
        Result: ExampleSchema,
        execute: ({ userId, id }) => sql`
          SELECT ${columns}
          FROM examples
          WHERE id = ${id} AND user_id = ${userId}
          LIMIT 1
        `,
      });

      const create = SqlSchema.findOne({
        Request: CreateExampleRequest,
        Result: ExampleSchema,
        execute: ({ userId, payload }) => sql`
          INSERT INTO examples (user_id, name, description)
          VALUES (${userId}, ${payload.name}, ${payload.description ?? null})
          RETURNING ${columns}
        `,
      });

      const update = SqlSchema.findOneOption({
        Request: UpdateExampleRequest,
        Result: ExampleSchema,
        execute: ({ userId, id, payload }) => sql`
          UPDATE examples
          SET ${sql.update({ ...payload, updated_at: new Date() })}
          WHERE id = ${id} AND user_id = ${userId}
          RETURNING ${columns}
        `,
      });

      const remove = SqlSchema.findOneOption({
        Request: FindExampleRequest,
        Result: ExampleSchema,
        execute: ({ userId, id }) => sql`
          DELETE FROM examples
          WHERE id = ${id} AND user_id = ${userId}
          RETURNING ${columns}
        `,
      });

      return { find, findOne, create, update, delete: remove };
    }),
  },
) {
  static readonly baseLayer = Layer.effect(this, this.make);

  static readonly layer = this.baseLayer;
}
