/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_categories', function (table) {
        table.smallint("time", 5).defaultTo(null).after('icon');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_categories', function (table) {
        // Rollback changes
        table.dropColumn("time");
    });
};


