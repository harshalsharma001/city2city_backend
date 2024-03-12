/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema
        .createTable('c2c_reviews_ratings', function (table) {
            table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
            table.integer('customer_id', 11).notNullable();
            table.foreign('customer_id').references('id').inTable('c2c_users').onDelete('CASCADE').onUpdate('NO ACTION');
            table.integer('driver_id', 11).notNullable();
            table.foreign('driver_id').references('id').inTable('c2c_users').onDelete('CASCADE').onUpdate('NO ACTION');
            table.integer('job_id', 11).notNullable();
            table.foreign('job_id').references('id').inTable('c2c_jobs').onDelete('CASCADE').onUpdate('NO ACTION');
            table.specificType('review', 'text(1000) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci').notNullable();
            table.decimal('rating', 2, 1).notNullable();
            table.json('images').defaultTo(null);
            table.datetime('created_at').defaultTo(knex.fn.now());
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropSchema('c2c_reviews_ratings');
};