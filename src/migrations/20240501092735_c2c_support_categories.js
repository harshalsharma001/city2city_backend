/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema
        .createTable('c2c_support_categories', function (table) {
            table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
            table.integer('parent_id', 11).notNullable();
            table.integer('category_id', 11).notNullable();
            table.string('name', 50).notNullable();
            table.text('description');
            table.boolean('is_active').defaultTo(1).comment("1: yes, 0: no");
            table.timestamp('created_at').defaultTo(knex.fn.now());
            table.timestamp('updated_at').defaultTo(null);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropSchema('c2c_support_categories');

};