/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.createTable('c2c_tutorials', function (table) {
        table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
        table.integer('category_id', 11).notNullable().comment("foreign key constraint");
        table.foreign('category_id').references('id').inTable('c2c_categories').onDelete('CASCADE').onUpdate('NO ACTION');
        table.text('description');
        table.json('videos');
        table.datetime('created_at').defaultTo(knex.fn.now());
        table.datetime('updated_at').defaultTo(null);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropTableIfExists('c2c_tutorials');
};
