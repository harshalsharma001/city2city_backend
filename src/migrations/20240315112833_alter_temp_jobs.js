/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_temp_jobs', function (table) {
        table.json("payment_summary").defaultTo(null).after('items_json');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_temp_jobs', function (table) {
        // Rollback changes
        table.dropColumn("payment_summary");
    });
};