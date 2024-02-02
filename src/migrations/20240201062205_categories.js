/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema
        .createTable('swiftvan_categories', function (table) {
            table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
            table.integer('parent_id', 11).notNullable();
            table.string('name', 50).notNullable();
            table.string('icon', 100).defaultTo(null);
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
    return knex.schema.dropSchema('swiftvan_categories');

};
